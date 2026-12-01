#!/usr/bin/env bash

# Installed by root; never execute a checkout supplied by the SSH deploy user.
# Sourcing defines functions only, so tests can exercise the actual transaction.
fail() { printf '%s\n' "ERROR: $*" >&2; return 1; }

valid_digest() { [[ "$1" =~ ^sha256:[a-f0-9]{64}$ ]]; }
valid_revision() { [[ "$1" =~ ^[a-f0-9]{40}$ ]]; }

slot_port() {
  case "$1" in
    blue) echo 3011 ;;
    green) echo 3012 ;;
    spare) echo 3013 ;;
    *) return 1 ;;
  esac
}

probe_once() {
  curl --fail --silent --show-error --connect-timeout 2 --max-time 5 "$1" |
    jq -e --arg revision "$2" --arg slot "$3" \
      '.status == "ready" and .revision == $revision and .slot == $slot' >/dev/null
}

probe_identity() {
  # An unhealthy active release must still be replaceable/rollbackable. Its 503
  # body carries the same identity; only the candidate must be fully ready.
  curl --silent --show-error --connect-timeout 2 --max-time 5 "$1" |
    jq -e --arg revision "$2" --arg slot "$3" \
      '.revision == $revision and .slot == $slot' >/dev/null
}

wait_ready() {
  local attempt
  for ((attempt=1; attempt<=READINESS_ATTEMPTS; attempt++)); do
    if probe_once "$1" "$2" "$3"; then return 0; fi
    if ((attempt < READINESS_ATTEMPTS)); then sleep 2; fi
  done
  fail "Readiness failed for slot $3"
}

docker_clean() {
  env -i PATH="$PATH" HOME=/root docker "$@"
}

atomic_copy() {
  local tmp
  tmp=$(mktemp "${2}.XXXXXX")
  if ! install -m 0644 -- "$1" "$tmp" || ! mv -f -- "$tmp" "$2"; then
    rm -f -- "$tmp"
    return 1
  fi
}

cleanup_auth() {
  if [[ -n "${AUTH_DIR:-}" ]]; then
    rm -f -- "$AUTH_DIR/config.json"
    rmdir -- "$AUTH_DIR"
    AUTH_DIR=
  fi
}

finish_deploy() {
  local result=$1
  trap - EXIT INT TERM HUP
  set +e
  if [[ "${SWITCH_PENDING:-0}" == 1 ]]; then
    printf '%s\n' 'Restoring previous Caddy upstream.' >&2
    if atomic_copy "$UPSTREAM_BACKUP" "$UPSTREAM_FILE" &&
       caddy validate --config "$CADDY_CONFIG" --adapter caddyfile &&
       caddy reload --config "$CADDY_CONFIG" --adapter caddyfile &&
       { [[ -z "$ACTIVE_SLOT" ]] || wait_ready http://127.0.0.1:9081/api/health/ready "$ACTIVE_REVISION" "$ACTIVE_SLOT"; }; then
      if [[ -n "$ACTIVE_SLOT" ]]; then
        printf '%s\n' "${history[@]}" > "$STATE_DIR/active.restore"
        mv -f -- "$STATE_DIR/active.restore" "$STATE_DIR/active"
      else
        rm -f -- "$STATE_DIR/active"
      fi
      printf '%s\n' 'Previous upstream restored and verified.' >&2
    else
      printf '%s\n' 'ROLLBACK FAILED: inspect Caddy and both slots manually. No containers were stopped.' >&2
    fi
    result=1
  fi
  cleanup_auth
  rm -f -- "${UPSTREAM_BACKUP:-}" "${COMPOSE_ENV:-}" "${NEW_UPSTREAM:-}"
  exit "$result"
}

run_deploy() {
  local mode=$1 digest=${2:-} revision=${3:-} actor=${4:-} value port image actual
  ACTIVE_SLOT= ACTIVE_DIGEST= ACTIVE_REVISION= SWITCH_PENDING=0 AUTH_DIR= UPSTREAM_BACKUP= COMPOSE_ENV= NEW_UPSTREAM=
  history=()
  PREVIOUS_SLOT=
  trap 'finish_deploy "$?"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  trap 'exit 129' HUP

  if [[ -f "$STATE_DIR/active" ]]; then
    mapfile -t history < "$STATE_DIR/active"
    (( ${#history[@]} >= 1 && ${#history[@]} <= 2 ))
    for value in "${history[@]}"; do
      [[ "$value" =~ ^(blue|green|spare)\ sha256:[a-f0-9]{64}\ [a-f0-9]{40}$ ]] || { fail 'Invalid release state'; return 1; }
    done
    read -r ACTIVE_SLOT ACTIVE_DIGEST ACTIVE_REVISION <<< "${history[0]}"
    if (( ${#history[@]} == 2 )); then
      read -r PREVIOUS_SLOT PREVIOUS_DIGEST PREVIOUS_REVISION <<< "${history[1]}"
      [[ "$PREVIOUS_SLOT" != "$ACTIVE_SLOT" ]]
    fi
    port=$(slot_port "$ACTIVE_SLOT")
    # Never back up an uncommitted disk change left by a hard crash before reload.
    # Apply this guard to rollback too; an offline active container is still OK.
    [[ "$(cat -- "$UPSTREAM_FILE")" == "reverse_proxy 127.0.0.1:$port" ]] || {
      fail 'Disk upstream disagrees with active state; manual reconciliation required'
      return 1
    }
    # A crash or manual Caddy change must never cause us to replace a serving slot.
    if ! probe_identity http://127.0.0.1:9081/api/health/ready "$ACTIVE_REVISION" "$ACTIVE_SLOT"; then
      if [[ "$mode" != rollback ]]; then
        fail 'Live routing cannot be confirmed against state; manual reconciliation required'
        return 1
      fi
      # Rollback never replaces a container, so it can recover a crashed active
      # release safely after independently checking the previous slot below.
      printf '%s\n' 'Active identity unavailable; rollback will only switch to a verified existing slot.' >&2
    fi
  elif [[ "$(cat -- "$UPSTREAM_FILE")" != 'reverse_proxy 127.0.0.1:3998' ]]; then
    fail 'No active state: bootstrap requires the documented offline upstream'
    return 1
  fi

  # A failed candidate must not overwrite either of the two known releases.
  for SLOT in blue green spare; do
    if [[ "$SLOT" != "$ACTIVE_SLOT" && "$SLOT" != "$PREVIOUS_SLOT" ]]; then break; fi
  done
  port=$(slot_port "$SLOT")

  if [[ "$mode" == rollback ]]; then
    [[ -n "$PREVIOUS_SLOT" ]] || { fail 'No previous verified release'; return 1; }
    SLOT=$PREVIOUS_SLOT digest=$PREVIOUS_DIGEST revision=$PREVIOUS_REVISION
    port=$(slot_port "$SLOT")
    # Preserve the previous container's environment snapshot; do not recreate it.
    wait_ready "http://127.0.0.1:$port/api/health/ready" "$revision" "$SLOT" || return 1
  else
    valid_digest "$digest" && valid_revision "$revision" && [[ "$actor" =~ ^[A-Za-z0-9][A-Za-z0-9-]{0,38}$ ]] || {
      fail 'Invalid digest, revision or registry actor'; return 1;
    }
    # The main branch can advance while an older CI build is waiting on this lock.
    local main_ref
    main_ref=$(timeout 15 git ls-remote https://github.com/Hamer-2014/A_AIClothesVideo.git refs/heads/main)
    if [[ "${main_ref%%[[:space:]]*}" != "$revision" ]]; then
      printf '%s\n' 'Skipping superseded build.'
      return 0
    fi
    AUTH_DIR=$(mktemp -d "$AUTH_BASE/aiclothesvideo-ghcr.XXXXXX")
    chmod 0700 "$AUTH_DIR"
    docker_clean --config "$AUTH_DIR" login ghcr.io --username "$actor" --password-stdin
    docker_clean --config "$AUTH_DIR" pull "$IMAGE_REPO@$digest"
    cleanup_auth
    image="$IMAGE_REPO@$digest"
    actual=$(docker_clean image inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' "$image")
    [[ "$actual" == "$revision" ]] || { fail 'Image revision label disagrees with requested commit'; return 1; }

    COMPOSE_ENV=$(mktemp "$STATE_DIR/compose.XXXXXX")
    printf 'SLOT=%s\nAPP_IMAGE=%s\nAPP_REVISION=%s\nAPP_PORT=%s\n' "$SLOT" "$image" "$revision" "$port" > "$COMPOSE_ENV"
    docker_clean compose --project-name "aiclothesvideo-$SLOT" --project-directory "$DEPLOY_DIR" \
      --file "$DEPLOY_DIR/compose.yml" --env-file "$COMPOSE_ENV" up -d --no-deps --no-build --pull never app
    wait_ready "http://127.0.0.1:$port/api/health/ready" "$revision" "$SLOT"
  fi

  UPSTREAM_BACKUP=$(mktemp "$STATE_DIR/upstream.XXXXXX")
  cp -- "$UPSTREAM_FILE" "$UPSTREAM_BACKUP"
  NEW_UPSTREAM=$(mktemp "$STATE_DIR/candidate.XXXXXX")
  printf 'reverse_proxy 127.0.0.1:%s\n' "$port" > "$NEW_UPSTREAM"
  SWITCH_PENDING=1
  atomic_copy "$NEW_UPSTREAM" "$UPSTREAM_FILE"
  caddy validate --config "$CADDY_CONFIG" --adapter caddyfile
  caddy reload --config "$CADDY_CONFIG" --adapter caddyfile
  wait_ready http://127.0.0.1:9081/api/health/ready "$revision" "$SLOT"
  printf '%s %s %s\n' "$SLOT" "$digest" "$revision" > "$STATE_DIR/active.new"
  if [[ -n "$ACTIVE_SLOT" ]]; then printf '%s\n' "${history[0]}" >> "$STATE_DIR/active.new"; fi
  mv -f -- "$STATE_DIR/active.new" "$STATE_DIR/active"
  SWITCH_PENDING=0
  if [[ "$mode" == deploy && -n "$PREVIOUS_SLOT" ]]; then
    docker_clean stop --time 60 "aiclothesvideo-$PREVIOUS_SLOT-app-1" >/dev/null || true
  fi
  printf 'Active slot=%s revision=%s image=%s@%s; previous slot retained.\n' "$SLOT" "$revision" "$IMAGE_REPO" "$digest"
}

main() {
  set -Eeuo pipefail
  umask 077
  export PATH=/usr/sbin:/usr/bin:/sbin:/bin
  [[ "$EUID" == 0 ]] || { fail 'Must run via the restricted sudo entry'; exit 1; }
  readonly DEPLOY_DIR=/srv/apps/aiclothesvideo/deploy
  readonly STATE_DIR=/srv/apps/aiclothesvideo/state
  readonly UPSTREAM_FILE=/srv/apps/aiclothesvideo/proxy/upstream.caddy
  readonly CADDY_CONFIG=/etc/caddy/Caddyfile
  readonly AUTH_BASE=/run
  readonly IMAGE_REPO=ghcr.io/hamer-2014/a_aiclothesvideo
  readonly READINESS_ATTEMPTS=15
  case "${1:-}" in
    deploy) [[ "$#" == 4 ]] || { fail 'Usage: deploy DIGEST COMMIT ACTOR (registry token on stdin)'; exit 1; } ;;
    rollback) [[ "$#" == 1 ]] || { fail 'Usage: rollback'; exit 1; } ;;
    *) fail 'Expected deploy or rollback'; exit 1 ;;
  esac
  # State/config/script paths and all their parent directories must be root owned.
  exec 9>/run/lock/aiclothesvideo-deploy.lock
  flock -w 600 9 || { fail 'Another deployment holds the lock'; exit 1; }
  run_deploy "$@"
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  main "$@"
fi

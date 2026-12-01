#!/bin/bash
set -euo pipefail
IFS= read -rt 15 revision
IFS= read -rt 15 digest
IFS= read -rt 15 actor
[[ "$revision" =~ ^[a-f0-9]{40}$ && "$digest" =~ ^sha256:[a-f0-9]{64}$ ]]
[[ "$actor" =~ ^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}$ ]]
exec /usr/local/sbin/aiclothesvideo-deploy deploy "$digest" "$revision" "$actor"

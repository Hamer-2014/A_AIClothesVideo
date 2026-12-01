FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM dependencies AS builder
COPY . .
ARG APP_URL=https://aiclothesvideo.com
# Public pages initialize the auth client while Next determines their rendering mode.
RUN NEXT_STANDALONE=1 APP_URL="$APP_URL" BETTER_AUTH_URL="$APP_URL" \
    DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    BETTER_AUTH_SECRET=local-build-placeholder-never-used-at-runtime \
    GOOGLE_CLIENT_ID=build-placeholder GOOGLE_CLIENT_SECRET=build-placeholder \
    pnpm build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
ARG APP_REVISION
LABEL org.opencontainers.image.source=https://github.com/Hamer-2014/A_AIClothesVideo \
      org.opencontainers.image.revision=$APP_REVISION
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

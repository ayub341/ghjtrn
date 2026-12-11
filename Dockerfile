# Сборка и запуск «Тропы» в контейнере (Render, Railway, Fly.io, любой VPS с Docker).
# Node 22: нужен встроенный модуль node:sqlite (Node.js ≥ 22.13).

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# База во время сборки — временная, в образ она не попадает
RUN TROPA_DB_PATH=/tmp/build.db npm run build && rm -f /tmp/build.db*

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    TROPA_DB_PATH=/app/data/tropa.db
COPY --from=build /app/package.json /app/package-lock.json /app/next.config.ts ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
# Эти файлы читает next.config.ts при запуске
COPY --from=build /app/src/lib/photo-widths.json /app/src/lib/image-loader.ts ./src/lib/
COPY --from=build --chown=node:node /app/.next ./.next
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
EXPOSE 3000
# База создаётся и заполняется турами при первом запуске
CMD ["node", "node_modules/next/dist/bin/next", "start"]

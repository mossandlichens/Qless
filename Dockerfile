# Single-container image: the API serves the built frontend, so one container
# (plus Postgres) is the whole app. Used by Render (render.yaml) and any host
# that runs one Docker image. Build: docker build -t qless .

FROM node:22-alpine AS web
WORKDIR /web
COPY Frontend/package*.json ./
RUN npm ci
COPY Frontend/ ./
RUN npm run build

FROM node:22-alpine AS api-deps
WORKDIR /app
RUN apk add --no-cache openssl
COPY Backend/package*.json ./
COPY Backend/prisma ./prisma
# --omit=optional skips embedded-postgres binaries (local-dev only).
RUN npm ci --omit=optional && npx prisma generate

FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production PORT=4000 STATIC_DIR=/app/public
COPY --from=api-deps /app/node_modules ./node_modules
COPY --chown=node:node Backend/ ./
COPY --from=web --chown=node:node /web/dist ./public
USER node
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=3s --start-period=30s CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" || exit 1
CMD ["sh", "-c", "npx prisma migrate deploy && node scripts/seed-if-empty.js && node src/server.js"]

# The images for the public server. The Dockerfile in the main folder is for development.
FROM node:24-slim AS packages
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
COPY admin/package.json admin/

FROM packages AS interfaces
RUN npm ci
COPY frontend frontend
COPY admin admin
RUN npm run build -w frontend && npm run build -w admin -- --base=/admin/

FROM packages AS backend
ENV NODE_ENV=production
RUN npm ci --omit=dev -w backend
COPY backend backend
USER node
CMD ["node", "backend/src/server.js"]

FROM caddy:2-alpine AS web
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY deploy/start-web.sh /start-web.sh
COPY --from=interfaces /app/frontend/dist /srv/frontend
COPY --from=interfaces /app/admin/dist /srv/admin
CMD ["sh", "/start-web.sh"]

# One development image, shared by the backend and both interfaces.
FROM node:24-slim
WORKDIR /app
RUN chown node:node /app
USER node

# Installed before the source is copied, so code changes don't reinstall them.
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node backend/package.json backend/
COPY --chown=node:node frontend/package.json frontend/
COPY --chown=node:node admin/package.json admin/
RUN npm ci

COPY --chown=node:node . .

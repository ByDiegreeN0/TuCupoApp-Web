# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Development server with automatic reload: docker compose --profile dev up --watch dev
FROM deps AS dev
COPY --chown=node:node . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM deps AS build
# They end up inside the page: never a secret. Changing them requires building again.
ARG VITE_DATA_SOURCE
ARG VITE_API_URL
COPY --chown=node:node . .
RUN npm run build

# What is published: only the built files and Nginx.
FROM nginx:1.30.9-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
ENV NGINX_ENTRYPOINT_QUIET_LOGS=1
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --start-interval=1s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/health"]

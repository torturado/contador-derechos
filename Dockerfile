# Builds the static site and serves it with nginx on port 80, as Coolify expects.
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# Coolify routes traffic only to a healthy container; a short start interval keeps deploys reachable.
HEALTHCHECK --interval=30s --start-period=10s --start-interval=2s CMD wget -qO- http://127.0.0.1/health || exit 1

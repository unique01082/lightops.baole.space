# Stage 1: Build
FROM node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@10.28.1 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# Stage 2: Serve
FROM nginx:1.30.7-alpine

# SHA commit đang build (#1980). Dokploy đặt build arg GIT_SHA; không đặt thì "unknown".
ARG GIT_SHA=unknown

COPY --from=build /app/dist /usr/share/nginx/html

# /release.json tĩnh {app, sha, built_at}; chỉ giữ ký tự [A-Za-z0-9._-] trong sha để JSON luôn hợp lệ.
RUN SHA="$(printf '%s' "$GIT_SHA" | tr -cd 'A-Za-z0-9._-')" \
  && printf '{"app":"lightops","sha":"%s","built_at":"%s"}\n' "${SHA:-unknown}" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > /usr/share/nginx/html/release.json

# Cấu hình nginx (SPA fallback + security headers) nằm trong nginx.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

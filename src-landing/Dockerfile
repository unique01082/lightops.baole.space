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

COPY --from=build /app/dist /usr/share/nginx/html

# SPA fallback: route all requests to index.html.
# gzip_proxied any: Caddy in front adds a Via header, and nginx skips compressing proxied requests
# without it. Vite fingerprints /assets/, so those files can be cached for good; index.html (also the
# SPA fallback) names the current chunks, so it is revalidated on every load.
RUN printf 'server {\n\
  listen 80;\n\
  server_name _;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  gzip on;\n\
  gzip_proxied any;\n\
  gzip_vary on;\n\
  gzip_comp_level 6;\n\
  gzip_min_length 1024;\n\
  gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;\n\
  location /assets/ {\n\
  try_files $uri =404;\n\
  add_header Cache-Control "public, max-age=31536000, immutable";\n\
  }\n\
  location = /index.html {\n\
  add_header Cache-Control "no-cache";\n\
  }\n\
  location / {\n\
  try_files $uri $uri/ /index.html;\n\
  }\n\
  }\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

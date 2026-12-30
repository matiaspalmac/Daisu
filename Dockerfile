FROM oven/bun:1.5-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Written into the pages: the canonical address and the sitemap
ARG APP_URL
# Any value keeps a test server out of the search engines
ARG NOINDEX
ENV APP_URL=$APP_URL NOINDEX=$NOINDEX NEXT_TELEMETRY_DISABLED=1
RUN bun run build

FROM oven/bun:1.5-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=bun:bun /app/.next/standalone ./
COPY --from=build --chown=bun:bun /app/.next/static ./.next/static
COPY --from=build --chown=bun:bun /app/public ./public
USER bun
EXPOSE 3000
CMD ["bun", "server.js"]

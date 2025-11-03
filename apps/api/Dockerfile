FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies
FROM base AS install
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

# Build the app
FROM base AS build
COPY --from=install /app/node_modules ./node_modules
COPY . .

# Production
FROM base AS production
COPY --from=install /app/node_modules ./node_modules
COPY --from=build /app .

EXPOSE 3001

CMD ["bun", "run", "src/index.ts"]

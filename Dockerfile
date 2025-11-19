# syntax=docker/dockerfile:1.4

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first (for better layer caching)
COPY package.json package-lock.json* ./

# Install dependencies with cache mount and optimization
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm ci --prefer-offline --no-audit

# Copy .env file (Vite reads this during build for VITE_APP_* variables)
COPY .env* ./

# Copy source code
COPY . .

# Build application (Vite embeds env vars from .env into bundle)
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install serve globally with cache
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm install -g serve@14 --prefer-offline

# Copy ONLY build output (NOT .env file)
COPY --from=builder /app/build ./build

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

# Port and healthcheck as environment variables (runtime - can be overridden)
ENV PORT=3000
ENV HEALTHCHECK_HOST=localhost
ENV HEALTHCHECK_PATH=/v1/utilities/healthcheck
EXPOSE ${PORT}

# Health check - uses app's built-in healthcheck endpoint (dynamic host & path)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD sh -c "wget --no-verbose --tries=1 --spider http://${HEALTHCHECK_HOST}:${PORT}${HEALTHCHECK_PATH} || exit 1"

# Start serve with dynamic port from ENV
CMD sh -c "serve -s build -l ${PORT} --no-clipboard"

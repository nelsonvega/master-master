###############################################################################
#  Mastery System — Docker image
#
#  Multi-stage:
#    1. web-build → builds the React app to mastery-viewer/dist/
#    2. runtime   → Node + Python + the generator + the prebuilt dist
#
#  At runtime the Express server (port 3001) serves both /api/* and the
#  static React app from the same origin. The Python generator is reachable
#  by the create/regenerate endpoints; the same image therefore covers the
#  viewer surface AND the generator CLI.
###############################################################################

# ---------------------------------------------------------------------------
#  Stage 1 — build the React frontend
# ---------------------------------------------------------------------------
FROM node:20-alpine AS web-build
WORKDIR /build

# Install dependencies (cached layer)
COPY mastery-viewer/package.json mastery-viewer/package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

# Build
COPY mastery-viewer/ ./
RUN npm run build && ls -la dist


# ---------------------------------------------------------------------------
#  Stage 2 — runtime
# ---------------------------------------------------------------------------
FROM node:20-alpine

# Python + PyYAML for the generator. tini for clean signal handling.
RUN apk add --no-cache python3 py3-pip py3-yaml tini bash

WORKDIR /app

# Copy the bits the running server + generator need (skip tests, viewer dev files, etc.)
COPY master-plan-agent.md                 ./master-plan-agent.md
COPY scripts/                             ./scripts/
COPY mastery-template/                    ./mastery-template/
COPY mastery-viewer/package.json          ./mastery-viewer/package.json
COPY mastery-viewer/package-lock.json*    ./mastery-viewer/
COPY mastery-viewer/server.mjs            ./mastery-viewer/server.mjs

# Production dependencies only — no Vite, no concurrently, no test deps.
WORKDIR /app/mastery-viewer
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev --no-audit --no-fund; fi

# Bring in the built static frontend from stage 1.
COPY --from=web-build /build/dist ./dist

# Defaults — override at run time via docker-compose / -e.
ENV NODE_ENV=production \
    MASTERY_VIEWER_MODE=production \
    MASTERY_VIEWER_PORT=3001 \
    MASTERY_HOME=/app \
    MASTERY_GENERATOR=/app/scripts/generate-mastery.py \
    MASTERY_PYTHON=python3 \
    MASTERY_STATE_FILE=/var/lib/mastery/config.json \
    MASTERY_ROOT=/data

# State + data volumes (declared so they show up under `docker inspect`).
RUN mkdir -p /data /var/lib/mastery
VOLUME ["/data", "/var/lib/mastery"]

EXPOSE 3001

# Lightweight healthcheck — fetch /api/config (the simplest endpoint).
HEALTHCHECK --interval=30s --timeout=4s --start-period=8s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${MASTERY_VIEWER_PORT}/api/config" >/dev/null || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.mjs"]

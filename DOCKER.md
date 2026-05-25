---
noteId: "b09811d0587511f1afcc8fb24c7595a4"
tags: []

---

# Docker Deployment

The mastery viewer ships with a Docker image and a `docker-compose.yml` so you can run the dashboard + API + generator anywhere Docker runs — laptop, NAS, VPS, Kubernetes.

## TL;DR

```bash
cp .env.example .env       # set MASTERY_DATA to wherever your profiles live
docker compose up -d --build
# open http://localhost:3001
```

That's it. The compose stack builds the image, runs it, exposes port 3001, and persists everything (profiles on the host, config in a named volume).

## What's in the image

| Layer | Purpose |
|-------|---------|
| `node:20-alpine` base | Express server (`mastery-viewer/server.mjs`) |
| `python3` + `py3-yaml` | Runs `scripts/generate-mastery.py` for create/regenerate endpoints |
| Built React app (`/app/mastery-viewer/dist`) | Static frontend served by Express on port 3001 |
| `/app/scripts/`, `/app/mastery-template/`, `/app/master-plan-agent.md` | Everything the generator needs |
| `tini` | PID 1 for clean signal handling and zombie reaping |

Production mode (`MASTERY_VIEWER_MODE=production`) makes Express serve both `/api/*` and the SPA from one port — no Vite, no proxy, no second process.

## Volumes & persistence

The compose file creates two mount points:

| Mount | Type | Holds |
|-------|------|-------|
| `${MASTERY_DATA}` → `/data` | Bind mount | **Your mastery-`<topic>`/ profile folders.** Lives on the host filesystem; survives container removal. Edit profiles with any editor, commit them to git, back them up — they're just regular folders. |
| `mastery-config` → `/var/lib/mastery` | Named Docker volume | Registered roots list (`config.json`). Survives container restarts. Wipe with `docker compose down -v`. |

When the server boots and finds no config, it seeds the roots list with `/data` so the bind-mounted folder is scanned out of the box.

## Configuration

Everything is driven by `.env` (for the compose file) and environment variables (forwarded into the container).

### `.env` (host-side)

```
MASTERY_DATA=./data         # host path to your mastery folders (bind-mounted as /data)
HOST_PORT=3001              # host port to expose
```

### Container env vars (defaults in Dockerfile)

| Var | Default | Purpose |
|-----|---------|---------|
| `MASTERY_VIEWER_MODE` | `production` | Enables static-serving of the React build |
| `MASTERY_VIEWER_PORT` | `3001` | Express listen port (inside the container) |
| `MASTERY_VIEWER_DIST` | `/app/mastery-viewer/dist` | Where the built React app lives |
| `MASTERY_STATE_FILE` | `/var/lib/mastery/config.json` | Where roots are persisted |
| `MASTERY_HOME` | `/app` | Repo root inside the container |
| `MASTERY_GENERATOR` | `/app/scripts/generate-mastery.py` | Python generator path |
| `MASTERY_PYTHON` | `python3` | Interpreter for the generator |
| `MASTERY_ROOT` | `/data` | Default root the server seeds on first run |

Override any of these in `docker-compose.yml` under `environment:`.

## Common operations

| Operation | Command |
|-----------|---------|
| First start (build + run) | `docker compose up -d --build` |
| Restart | `docker compose restart` |
| Tail logs | `docker compose logs -f mastery` |
| Stop | `docker compose down` |
| Stop + drop config | `docker compose down -v` |
| Run the generator directly | `docker compose exec mastery python3 /app/scripts/generate-mastery.py "My Topic"` |
| Shell into the container | `docker compose exec mastery bash` |
| Rebuild after code changes | `docker compose up -d --build` |
| Pull image (if you've pushed it) | `docker compose pull && docker compose up -d` |

## Running the generator from outside

The same image is a CLI generator. Run a one-shot generator without keeping the viewer up:

```bash
docker run --rm -v "$PWD/data:/data" mastery-system:latest \
    python3 /app/scripts/generate-mastery.py "Linear Algebra" \
    --domain "Mathematics" --hours-per-week 12 --target-days 60 \
    --output-dir /data
```

The new profile lands in `./data/mastery-linear-algebra/` on the host.

## Healthcheck

The Dockerfile defines a healthcheck against `/api/config`. `docker compose ps` shows `(healthy)` / `(unhealthy)`. Useful for orchestrators (Kubernetes liveness probes, Compose `depends_on: service_healthy`).

## Reverse proxy / TLS

For public deployment, terminate TLS at a reverse proxy and point it at port 3001. Caddy is the smallest sane option:

```caddy
mastery.example.com {
  reverse_proxy localhost:3001
}
```

(Or Traefik / nginx / cloudflared — any HTTPS reverse proxy works since the app speaks plain HTTP.)

## Image size

Roughly:
- web-build stage: ~600 MB (deps + Vite output)
- runtime: ~200 MB (alpine + node + python3 + production deps + dist)

Final pushed image is the runtime stage only — the build stage is discarded.

## What's NOT in the image

- The **mastery-mcp** Python server. MCP is stdio-based; it's meant to be installed locally so your MCP client (Claude Desktop / Claude Code) can spawn it as a subprocess. Containerising it adds latency and complexity without benefit. See `mastery-mcp/README.md`.
- Generator-CLI launchers (`run-mastery.bat` / `run-mastery.sh`). Those are convenience wrappers for the host; use `docker compose exec` or `docker run` for the same effect.
- Test scratch folders (`_test_*`, `*.egg-info`, `node_modules`). Excluded via `.dockerignore`.

## Troubleshooting

| Symptom | Likely cause / fix |
|--------|-------------------|
| `/api/config` returns `{"roots": []}` after first boot | First-run config didn't seed. Add a root through the UI or `POST /api/roots`. |
| Generator endpoints fail with "generator not found" | `MASTERY_GENERATOR` doesn't point at an existing file — check `docker compose exec mastery ls /app/scripts/`. |
| Created profiles aren't visible on the host | The host bind-mount path doesn't match `/data` inside. Verify `MASTERY_DATA` in `.env`. |
| Permission denied writing to `/data` | The bind-mount source isn't writable by the container user (uid 0 by default). On Linux: `chmod a+w ./data` or set `user:` in the compose file. |
| Port 3001 conflict | Set `HOST_PORT=3010` in `.env` and restart. |
| Container marks itself unhealthy | Check `docker compose logs mastery` — the most common cause is the React build missing (`MASTERY_VIEWER_DIST` mismatch). |

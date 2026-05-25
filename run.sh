#!/usr/bin/env bash
# ============================================================================
#  run.sh — One-shot orchestrator for the Mastery System (POSIX twin of run.bat).
#
#   1. Bootstraps .env if missing
#   2. Builds + starts the dashboard via Docker Compose
#   3. Builds the MCP Docker image
#   4. Installs the MCP natively (so 'mastery-mcp' works from any shell)
#   5. Prints access URL + Claude Desktop config snippets (native or Docker)
#
#  Usage:
#    ./run.sh              full bring-up
#    ./run.sh down         stop the dashboard container
#    ./run.sh logs         tail dashboard logs
#    ./run.sh status       show service state
# ============================================================================
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# ---------- Subcommands ----------
case "${1:-}" in
    down)   docker compose down;           exit 0 ;;
    logs)   docker compose logs -f mastery; exit 0 ;;
    status) docker compose ps;             exit 0 ;;
esac

# ---------- Sanity ----------
command -v docker >/dev/null 2>&1 || {
    echo "ERROR: docker not found on PATH." >&2; exit 1; }
docker compose version >/dev/null 2>&1 || {
    echo "ERROR: 'docker compose' subcommand not available." >&2; exit 1; }

# ---------- .env bootstrap ----------
if [[ ! -f .env && -f .env.example ]]; then
    echo "Creating .env from .env.example ..."
    cp .env.example .env
fi

HOST_PORT="$(awk -F= '/^HOST_PORT=/{print $2; exit}' .env 2>/dev/null || true)"
MASTERY_DATA="$(awk -F= '/^MASTERY_DATA=/{print $2; exit}' .env 2>/dev/null || true)"
MASTERY_PATHS="$(awk -F= '/^MASTERY_PATHS=/{print $2; exit}' .env 2>/dev/null || true)"
HOST_PORT="${HOST_PORT:-3001}"
MASTERY_DATA="${MASTERY_DATA:-./data}"
# Fall back to a single-entry list containing MASTERY_DATA if MASTERY_PATHS empty.
MASTERY_PATHS="${MASTERY_PATHS:-$MASTERY_DATA}"

# Generate docker-compose.override.yml so each path in MASTERY_PATHS gets a
# bind mount (/data/0, /data/1, ...) and the server gets MASTERY_PATH_MAP.
echo "Generating docker-compose.override.yml from MASTERY_PATHS=$MASTERY_PATHS"
PYBIN=""
for c in python3 python py; do
    if command -v "$c" >/dev/null 2>&1; then PYBIN="$c"; break; fi
done
if [[ -n "$PYBIN" ]]; then
    if ! MASTERY_PATHS="$MASTERY_PATHS" "$PYBIN" scripts/generate-compose-override.py; then
        echo "WARN: override generator failed; falling back to single-mount mode."
        rm -f docker-compose.override.yml
    fi
else
    echo "WARN: python not found; falling back to single-mount mode."
    rm -f docker-compose.override.yml
fi

# Keep MASTERY_DATA_ABS exported for the back-compat single-mount path.
mkdir -p "$MASTERY_DATA"
DATA_ABS="$(cd "$MASTERY_DATA" && pwd)"
export MASTERY_DATA_ABS="$DATA_ABS"

echo
echo "=== [1/4] Dashboard (Docker Compose) ==="
docker compose up -d --build

echo
echo "=== [2/4] MCP Docker image ==="
if ! docker build -f Dockerfile.mcp -t mastery-mcp:latest .; then
    echo "WARN: MCP image build failed; dashboard is still up. Rerun later to retry." >&2
fi

echo
echo "=== [3/4] MCP native install ==="
PY=""
for candidate in python3 python py; do
    if command -v "$candidate" >/dev/null 2>&1; then PY="$candidate"; break; fi
done
if [[ -z "$PY" ]]; then
    echo "SKIP: Python not on PATH. Use the Docker image instead."
else
    if (cd mastery-mcp && "$PY" -m pip install --user --quiet -e . 2>/dev/null); then
        echo "MCP installed locally (editable mode)."
    else
        echo "WARN: 'pip install --user -e .' failed. Try a virtualenv or pipx."
    fi
fi

# ---------- Resolve Claude Desktop config path per OS ----------
case "$(uname -s)" in
    Darwin*)   CFG_PATH="\$HOME/Library/Application Support/Claude/claude_desktop_config.json" ;;
    Linux*)    CFG_PATH="\$HOME/.config/Claude/claude_desktop_config.json" ;;
    *)         CFG_PATH="\$APPDATA/Claude/claude_desktop_config.json" ;;
esac

cat <<EOF

=== [4/4] Summary ===

============================================================
 Mastery System is up.
============================================================

 Dashboard:  http://localhost:${HOST_PORT}
 Profiles:   ${DATA_ABS}
 Compose:    'docker compose ps' / 'docker compose logs -f mastery'

 --- MCP server — two ways to register with Claude Desktop ---

 Config file location: ${CFG_PATH}

 A) Native (recommended — lower latency):
    {
      "mcpServers": {
        "mastery": {
          "command": "python",
          "args": ["-m", "mastery_mcp.server"]
        }
      }
    }

 B) Docker image (no native Python install needed):
    {
      "mcpServers": {
        "mastery": {
          "command": "docker",
          "args": [
            "run", "-i", "--rm",
            "-v", "${DATA_ABS}:/data",
            "-v", "mastery-mcp-config:/var/lib/mastery",
            "mastery-mcp:latest"
          ]
        }
      }
    }

 Restart Claude Desktop after editing the config.

 Common ops:
   ./run.sh status     show service state
   ./run.sh logs       tail dashboard logs
   ./run.sh down       stop the dashboard

EOF

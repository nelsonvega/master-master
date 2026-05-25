#!/usr/bin/env bash
# ============================================================================
#  start.sh — Launch the Mastery Viewer (Express API + Vite React app).
#  First run installs dependencies; subsequent runs just start the app.
# ============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Optional override: edit this to set the root path the server scans
# (otherwise the viewer uses ~/.mastery-viewer-config.json or D:/src/master).
# export MASTERY_ROOT="$HOME/projects/mastery"

if [[ ! -d node_modules ]]; then
    echo "Installing dependencies (one-time, ~30s)..."
    if ! npm install; then
        echo "Dependency install failed. Check that Node.js >= 18 is installed." >&2
        exit 1
    fi
fi

echo
echo "Starting Mastery Viewer..."
echo "  API:  http://localhost:3001"
echo "  Web:  http://localhost:5173"
echo

exec npm run dev

#!/usr/bin/env bash
# ============================================================================
#  install.sh — One-shot installer for the mastery-mcp server.
# ============================================================================
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

PY=""
for candidate in python3 python py; do
    if command -v "$candidate" >/dev/null 2>&1; then
        PY="$candidate"; break
    fi
done
if [[ -z "$PY" ]]; then
    echo "ERROR: Python 3.10+ not found on PATH." >&2
    exit 1
fi

echo "Installing mastery-mcp (editable mode)..."
"$PY" -m pip install --user -e . || {
    echo
    echo "Install failed. Try a virtualenv, or pass --break-system-packages." >&2
    exit 1
}

ROOT="$(pwd)"
MASTERY_HOME="${ROOT%/mastery-mcp}"

cat <<EOF

============================================================
Install OK. The 'mastery-mcp' command is now on PATH.
============================================================

Add this to your Claude Desktop config:
  macOS:   ~/Library/Application Support/Claude/claude_desktop_config.json
  Linux:   ~/.config/Claude/claude_desktop_config.json

{
  "mcpServers": {
    "mastery": {
      "command": "mastery-mcp",
      "env": {
        "MASTERY_HOME": "$MASTERY_HOME"
      }
    }
  }
}

See claude_desktop_config.example.json for the full example.
EOF

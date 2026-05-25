#!/usr/bin/env bash
# ============================================================================
#  run-viewer.sh — One-click launch of the Mastery Viewer from the repo root.
#
#  Pairs with run-mastery.sh:
#     ./run-mastery.sh "Topic"   → generate a new profile
#     ./run-viewer.sh            → browse all profiles in the configured root
#
#  Optional: export MASTERY_ROOT here to override the viewer's default root.
#  Otherwise it uses ~/.mastery-viewer-config.json or D:/src/master.
# ============================================================================
set -euo pipefail

# Uncomment and edit to pin the root that the viewer scans for profiles:
# export MASTERY_ROOT="$HOME/projects/mastery"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VIEWER_DIR="$SCRIPT_DIR/mastery-viewer"

if [[ ! -f "$VIEWER_DIR/start.sh" ]]; then
    echo "ERROR: mastery-viewer/start.sh not found at:" >&2
    echo "  $VIEWER_DIR" >&2
    echo "Is this script being run from the repo root?" >&2
    exit 2
fi

exec "$VIEWER_DIR/start.sh" "$@"

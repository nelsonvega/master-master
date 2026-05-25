#!/usr/bin/env bash
# ============================================================================
#  run-mastery.sh — One-click launcher for the Mastery Profile generator.
#
#  Edit the variables in the CONFIGURE block below, then run:
#      ./run-mastery.sh                    (uses TOPIC defined below)
#      ./run-mastery.sh "My Topic Name"    (overrides TOPIC for this run)
#
#  Every parameter accepted by scripts/generate-mastery.py is exposed here.
#  Leave a value empty ("") to fall back to mastery-defaults.yaml / built-ins.
# ============================================================================
set -euo pipefail

# ---------- CONFIGURE: edit these once, keep them for future runs ----------

# Required: what you're learning. Multi-word topics are fine — keep the quotes.
TOPIC="Options Pricing and Greeks"

# Optional: parent domain (e.g., "Quantitative Finance"). Leave empty to skip.
DOMAIN="Quantitative Finance"

# How many hours/week you can dedicate. Built-in default is 10.
HOURS_PER_WEEK="10"

# Sprint length in days. Built-in default is 90.
TARGET_DAYS="90"

# Starting Dreyfus level:
#   Novice | AdvancedBeginner | Competent | Proficient | Expert
DREYFUS="Novice"

# One-sentence ultimate goal. Optional.
GOAL="Build and deploy a live options trading strategy"

# One-sentence prior-knowledge summary. Optional.
PRIOR_KNOWLEDGE="Solid Python, basic probability, no derivatives experience"

# Exact output folder (overrides OUTPUT_DIR if set). Leave empty to use
# OUTPUT_DIR + slugified topic name.
OUTPUT=""

# Parent directory for the generated mastery-<slug> folder. "." = current dir.
OUTPUT_DIR="."

# Path to mastery-template/ (leave empty to auto-detect next to this file).
TEMPLATE_DIR=""

# Path to a custom defaults file (leave empty to auto-detect).
CONFIG=""

# Path to a sources YAML file (e.g., my-sources.yaml) — its contents will
# replace the generated 09-resources/sources-manifest.yaml.
# See mastery-template/09-resources/sources-manifest.yaml for the format.
SOURCES=""

# Set to 1 to overwrite an existing destination folder. Use with care.
FORCE="0"

# Set to 1 to print the plan without writing any files.
DRY_RUN="0"

# ---------- END CONFIGURE ----------

# Allow CLI override of TOPIC: ./run-mastery.sh "Different Topic"
if [[ -n "${1:-}" ]]; then
    TOPIC="$1"
fi

if [[ -z "$TOPIC" ]]; then
    echo "ERROR: TOPIC is empty. Edit run-mastery.sh or pass a topic as the first argument." >&2
    echo 'Example: ./run-mastery.sh "Event-Driven Architecture"' >&2
    exit 2
fi

# Resolve Python
PY=""
for candidate in python3 python py; do
    if command -v "$candidate" >/dev/null 2>&1; then
        PY="$candidate"
        break
    fi
done
if [[ -z "$PY" ]]; then
    echo "ERROR: Python 3.9+ not found on PATH." >&2
    exit 3
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$SCRIPT_DIR/scripts/generate-mastery.py"
if [[ ! -f "$SCRIPT" ]]; then
    echo "ERROR: cannot find $SCRIPT" >&2
    exit 3
fi

# Build the argument array; empty values are simply omitted.
ARGS=("$TOPIC")
[[ -n "$DOMAIN"           ]] && ARGS+=(--domain "$DOMAIN")
[[ -n "$HOURS_PER_WEEK"   ]] && ARGS+=(--hours-per-week "$HOURS_PER_WEEK")
[[ -n "$TARGET_DAYS"      ]] && ARGS+=(--target-days "$TARGET_DAYS")
[[ -n "$DREYFUS"          ]] && ARGS+=(--dreyfus "$DREYFUS")
[[ -n "$GOAL"             ]] && ARGS+=(--goal "$GOAL")
[[ -n "$PRIOR_KNOWLEDGE"  ]] && ARGS+=(--prior-knowledge "$PRIOR_KNOWLEDGE")
[[ -n "$OUTPUT"           ]] && ARGS+=(--output "$OUTPUT")
[[ -n "$OUTPUT_DIR"       ]] && ARGS+=(--output-dir "$OUTPUT_DIR")
[[ -n "$TEMPLATE_DIR"     ]] && ARGS+=(--template-dir "$TEMPLATE_DIR")
[[ -n "$CONFIG"           ]] && ARGS+=(--config "$CONFIG")
[[ -n "$SOURCES"          ]] && ARGS+=(--sources "$SOURCES")
[[ "$FORCE"   == "1"      ]] && ARGS+=(--force)
[[ "$DRY_RUN" == "1"      ]] && ARGS+=(--dry-run)

echo "Running: $PY $SCRIPT ${ARGS[*]}"
echo
"$PY" "$SCRIPT" "${ARGS[@]}"

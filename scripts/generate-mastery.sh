#!/usr/bin/env bash
# generate-mastery.sh — Instantiate the Mastery Profile template for a topic.
#
# Precedence (lowest → highest): built-in defaults → mastery-defaults.yaml → CLI args.
#
# Defaults file search order (first found wins):
#   1. --config PATH
#   2. $MASTERY_DEFAULTS
#   3. ./mastery-defaults.yaml
#   4. <script-dir>/mastery-defaults.yaml
#   5. ~/.mastery-defaults.yaml
#
# Output location (first set wins):
#   --output PATH       → that exact folder
#   --output-dir DIR    → DIR/mastery-<slug>/
#   (neither)           → ./mastery-<slug>/
#
# Run with -h for the full option list.

set -euo pipefail

# ----- Built-in defaults -----
TOPIC=""
DOMAIN=""
HOURS_PER_WEEK=10
TARGET_DAYS=90
DREYFUS="Novice"
GOAL=""
PRIOR=""
OUTPUT=""
OUTPUT_DIR="."
TEMPLATE_DIR=""
CONFIG=""
FORCE=0
DRY_RUN=0
SHOW_DEFAULTS=0

# Track which args were set on the CLI so config file values don't overwrite them.
declare -A CLI_SET

usage() {
    cat <<EOF
Generate a fully instantiated Mastery Profile folder for a topic.

Usage:
  $(basename "$0") "<topic>" [options]

Options:
  --domain TEXT           Parent domain
  --hours-per-week N      Hours/week
  --target-days N         Sprint length in days
  --dreyfus LEVEL         Novice | AdvancedBeginner | Competent | Proficient | Expert
  --goal TEXT             Ultimate goal in one sentence
  --prior-knowledge TEXT  Prior-knowledge summary
  -o, --output PATH       Exact output folder (overrides --output-dir)
  --output-dir PATH       Parent directory for mastery-<slug>/
  --template-dir PATH     Path to mastery-template/ (auto-detected if omitted)
  --config PATH           Defaults file (overrides auto-search)
  --force                 Overwrite destination if it exists
  --dry-run               Show what would happen; make no changes
  --show-defaults         Print resolved defaults and exit
  -h, --help              Show this help

With a populated mastery-defaults.yaml, often only <topic> is needed:
  $(basename "$0") "Event-Driven Architecture"
EOF
}

# ----- Parse args (record which were set) -----
while [[ $# -gt 0 ]]; do
    case "$1" in
        -h|--help) usage; exit 0 ;;
        --show-defaults) SHOW_DEFAULTS=1; shift ;;
        --domain)           DOMAIN="$2";        CLI_SET[domain]=1;          shift 2 ;;
        --hours-per-week)   HOURS_PER_WEEK="$2"; CLI_SET[hours_per_week]=1; shift 2 ;;
        --target-days)      TARGET_DAYS="$2";   CLI_SET[target_days]=1;    shift 2 ;;
        --dreyfus)          DREYFUS="$2";       CLI_SET[dreyfus]=1;        shift 2 ;;
        --goal)             GOAL="$2";          CLI_SET[goal]=1;           shift 2 ;;
        --prior-knowledge)  PRIOR="$2";         CLI_SET[prior_knowledge]=1; shift 2 ;;
        -o|--output)        OUTPUT="$2";        CLI_SET[output]=1;         shift 2 ;;
        --output-dir)       OUTPUT_DIR="$2";    CLI_SET[output_dir]=1;     shift 2 ;;
        --template-dir)     TEMPLATE_DIR="$2";  CLI_SET[template_dir]=1;   shift 2 ;;
        --config)           CONFIG="$2";        shift 2 ;;
        --force)            FORCE=1;            shift ;;
        --dry-run)          DRY_RUN=1;          shift ;;
        -*) echo "Unknown option: $1" >&2; usage; exit 2 ;;
        *)
            if [[ -z "$TOPIC" ]]; then TOPIC="$1"; shift
            else echo "Unexpected argument: $1" >&2; exit 2
            fi
            ;;
    esac
done

# ----- Locate defaults file -----
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULTS_FILE=""
for candidate in \
    "$CONFIG" \
    "${MASTERY_DEFAULTS:-}" \
    "$(pwd)/mastery-defaults.yaml" \
    "$SCRIPT_DIR/mastery-defaults.yaml" \
    "$HOME/.mastery-defaults.yaml"; do
    if [[ -n "$candidate" && -f "$candidate" ]]; then
        DEFAULTS_FILE="$candidate"
        break
    fi
done

# ----- Apply defaults from file (only for keys NOT set on CLI) -----
apply_default() {
    # apply_default <key_name> <var_ref>
    local key="$1"
    local var="$2"
    if [[ -n "${CLI_SET[$key]:-}" ]]; then return; fi
    # Look up the value in the defaults file (flat YAML, key: value)
    if [[ -z "$DEFAULTS_FILE" ]]; then return; fi
    # Match: optional spaces, key, ":", value (strip inline comments + quotes)
    local val
    val=$(awk -F: -v k="$key" -v alt1="${key//_/-}" '
        BEGIN { match_found=0 }
        /^[[:space:]]*#/ { next }
        /^[[:space:]]*$/ { next }
        {
            line=$0
            # split on first colon manually
            idx=index(line, ":")
            if (idx==0) next
            keyfield=substr(line, 1, idx-1)
            valfield=substr(line, idx+1)
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", keyfield)
            if (keyfield == k || keyfield == alt1) {
                # strip inline comment
                sub(/#.*$/, "", valfield)
                gsub(/^[[:space:]]+|[[:space:]]+$/, "", valfield)
                # strip surrounding quotes
                if ((substr(valfield,1,1)=="\"" && substr(valfield,length(valfield),1)=="\"") || \
                    (substr(valfield,1,1)=="\047" && substr(valfield,length(valfield),1)=="\047")) {
                    valfield = substr(valfield, 2, length(valfield)-2)
                }
                print valfield
                exit
            }
        }
    ' "$DEFAULTS_FILE")
    if [[ -n "$val" ]]; then
        printf -v "$var" '%s' "$val"
    fi
}

apply_default "domain"          DOMAIN
apply_default "hours_per_week"  HOURS_PER_WEEK
apply_default "target_days"     TARGET_DAYS
apply_default "dreyfus"         DREYFUS
apply_default "goal"            GOAL
apply_default "prior_knowledge" PRIOR
apply_default "output"          OUTPUT
apply_default "output_dir"      OUTPUT_DIR
apply_default "template_dir"    TEMPLATE_DIR

# ----- Show defaults and exit -----
if [[ $SHOW_DEFAULTS -eq 1 ]]; then
    if [[ -n "$DEFAULTS_FILE" ]]; then
        echo "Defaults source: $DEFAULTS_FILE"
    else
        echo "Defaults source: (no config file found; using built-ins)"
    fi
    echo "  domain: \"$DOMAIN\""
    echo "  hours_per_week: $HOURS_PER_WEEK"
    echo "  target_days: $TARGET_DAYS"
    echo "  dreyfus: $DREYFUS"
    echo "  goal: \"$GOAL\""
    echo "  prior_knowledge: \"$PRIOR\""
    echo "  output: \"$OUTPUT\""
    echo "  output_dir: \"$OUTPUT_DIR\""
    echo "  template_dir: \"$TEMPLATE_DIR\""
    exit 0
fi

if [[ -z "$TOPIC" ]]; then
    echo "ERROR: topic is required (unless using --show-defaults)" >&2
    usage
    exit 2
fi

case "$DREYFUS" in
    Novice|AdvancedBeginner|Competent|Proficient|Expert) ;;
    *) echo "ERROR: invalid --dreyfus value: $DREYFUS" >&2; exit 2 ;;
esac

# ----- Locate template -----
if [[ -z "$TEMPLATE_DIR" ]]; then
    for candidate in \
        "$SCRIPT_DIR/../mastery-template" \
        "$SCRIPT_DIR/mastery-template" \
        "$(pwd)/mastery-template"; do
        if [[ -d "$candidate" ]]; then
            TEMPLATE_DIR="$candidate"
            break
        fi
    done
fi
if [[ -z "$TEMPLATE_DIR" || ! -d "$TEMPLATE_DIR" ]]; then
    echo "ERROR: could not locate mastery-template/. Pass --template-dir." >&2
    exit 2
fi
TEMPLATE_DIR="$(cd "$TEMPLATE_DIR" && pwd)"

# ----- Slugify -----
slugify() {
    local s="$1"
    s="$(echo "$s" | tr '[:upper:]' '[:lower:]')"
    s="$(echo "$s" | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
    printf '%s' "$s"
}
SLUG="$(slugify "$TOPIC")"
[[ -n "$SLUG" ]] || { echo "ERROR: topic produced empty slug" >&2; exit 2; }

# ----- Resolve destination -----
if [[ -n "$OUTPUT" ]]; then
    # Use --output as exact path
    case "$OUTPUT" in
        /*|[A-Za-z]:*) DEST="$OUTPUT" ;;
        *) DEST="$(pwd)/$OUTPUT" ;;
    esac
else
    mkdir -p "$OUTPUT_DIR"
    OUTPUT_DIR="$(cd "$OUTPUT_DIR" && pwd)"
    DEST="$OUTPUT_DIR/mastery-$SLUG"
fi

# ----- Derived values -----
TODAY="$(date +%Y-%m-%d)"
if date --version >/dev/null 2>&1; then
    END_DATE="$(date -d "+$TARGET_DAYS days" +%Y-%m-%d)"
else
    END_DATE="$(date -v+"${TARGET_DAYS}"d +%Y-%m-%d)"
fi
EST_HOURS_PROF=$(( (HOURS_PER_WEEK * TARGET_DAYS + 3) / 7 ))
EST_HOURS_MASTERY=$(( EST_HOURS_PROF * 5 ))
MONTH=$(date +%-m); YEAR=$(date +%Y)
Q_NUM=$(( (MONTH + 2) / 3 ))
QUARTER="Q${Q_NUM} ${YEAR}"

# ----- Banner -----
echo "Generating Mastery Profile"
echo "  Topic:        $TOPIC"
echo "  Domain:       ${DOMAIN:-(unset)}"
echo "  Hours/week:   $HOURS_PER_WEEK"
echo "  Target days:  $TARGET_DAYS"
echo "  Dreyfus:      $DREYFUS"
echo "  Destination:  $DEST"
[[ -n "$DEFAULTS_FILE" ]] && echo "  Defaults:     $DEFAULTS_FILE"
echo

# ----- Destination handling -----
if [[ -e "$DEST" ]]; then
    if [[ $FORCE -eq 1 && $DRY_RUN -eq 0 ]]; then
        rm -rf "$DEST"
    elif [[ $FORCE -eq 1 && $DRY_RUN -eq 1 ]]; then
        echo "[dry-run] Would remove existing $DEST"
    else
        echo "ERROR: destination already exists: $DEST" >&2
        echo "Use --force to overwrite." >&2
        exit 1
    fi
fi

if [[ $DRY_RUN -eq 1 ]]; then
    echo "[dry-run] Would copy $TEMPLATE_DIR -> $DEST"
    echo "[dry-run] Would substitute placeholders and fill metadata."
    exit 0
fi

# ----- Copy -----
mkdir -p "$(dirname "$DEST")"
cp -R "$TEMPLATE_DIR" "$DEST"

# ----- Substitution helper (delegates to python for safety) -----
PY="$(command -v python3 || command -v python || true)"
if [[ -z "$PY" ]]; then
    echo "ERROR: python3 not found on PATH (needed for substitution)" >&2
    exit 3
fi

apply_sub() {
    "$PY" - "$1" "$2" "$3" <<'PYEOF'
import sys
p, needle, repl = sys.argv[1], sys.argv[2], sys.argv[3]
with open(p, "r", encoding="utf-8") as f: text = f.read()
new = text.replace(needle, repl)
if new != text:
    with open(p, "w", encoding="utf-8", newline="") as f: f.write(new)
PYEOF
}

NEEDLES=(
    "[Topic Name]"
    "[Parent Domain]"
    '[e.g., "Options Pricing and Greeks"]'
    '[e.g., "Software Architecture"]'
    '[e.g., "Quantitative Finance"]'
)
REPLS=(
    "$TOPIC"
    "${DOMAIN:-[Parent Domain]}"
    "\"$TOPIC\""
    "$(if [[ -n "$DOMAIN" ]]; then echo "\"$DOMAIN\""; else echo '[e.g., "Software Architecture"]'; fi)"
    "$(if [[ -n "$DOMAIN" ]]; then echo "\"$DOMAIN\""; else echo '[e.g., "Quantitative Finance"]'; fi)"
)
if [[ -n "$GOAL" ]]; then
    NEEDLES+=("[your motivation — written in plain language]")
    REPLS+=("$GOAL")
fi
if [[ -n "$PRIOR" ]]; then
    NEEDLES+=('[e.g., "I know Python and basic statistics"]')
    REPLS+=("$PRIOR")
fi

CHANGED=0
while IFS= read -r -d '' file; do
    BEFORE="$(cat "$file")"
    for i in "${!NEEDLES[@]}"; do
        apply_sub "$file" "${NEEDLES[$i]}" "${REPLS[$i]}"
    done
    AFTER="$(cat "$file")"
    [[ "$BEFORE" != "$AFTER" ]] && CHANGED=$((CHANGED + 1))
done < <(find "$DEST" \( -name '*.md' -o -name '*.yaml' -o -name '*.yml' \) -type f -print0)

# ----- Fill mastery-profile.yaml -----
YAML="$DEST/mastery-profile.yaml"
apply_sub "$YAML" "estimated_hours_to_proficiency: 0" "estimated_hours_to_proficiency: $EST_HOURS_PROF"
apply_sub "$YAML" "estimated_hours_to_mastery: 0"     "estimated_hours_to_mastery: $EST_HOURS_MASTERY"
apply_sub "$YAML" "dreyfus_level: Novice"             "dreyfus_level: $DREYFUS"
apply_sub "$YAML" 'last_assessed: "YYYY-MM-DD"'       "last_assessed: \"$TODAY\""
apply_sub "$YAML" \
    'objective: "Achieve proficient-level mastery of [Topic] within 90 days"' \
    "objective: \"Achieve proficient-level mastery of $TOPIC within $TARGET_DAYS days\""

# ----- Fill OKRs -----
OKR="$DEST/06-okrs/current-okrs.md"
if [[ -f "$OKR" ]]; then
    apply_sub "$OKR" "- **Start:** YYYY-MM-DD" "- **Start:** $TODAY"
    apply_sub "$OKR" "- **End (90d):** YYYY-MM-DD" "- **End (${TARGET_DAYS}d):** $END_DATE"
    apply_sub "$OKR" "- **Quarter:** QX YYYY" "- **Quarter:** $QUARTER"
fi

# ----- Fill current-state -----
for rel in "10-current-state/dreyfus-level.md" "10-current-state/kc-mastery-vector.md"; do
    p="$DEST/$rel"
    [[ -f "$p" ]] || continue
    apply_sub "$p" "Last updated: YYYY-MM-DD" "Last updated: $TODAY"
done
DLP="$DEST/10-current-state/dreyfus-level.md"
if [[ -f "$DLP" ]]; then
    apply_sub "$DLP" \
        "**[Novice / Advanced Beginner / Competent / Proficient / Expert / Master]**" \
        "**$DREYFUS**"
fi

# ----- Manifest -----
# Single-quoted YAML scalars preserve backslashes (Windows paths) literally.
yq() {
    # yq <string>  → echoes a single-quoted YAML scalar
    local s="$1"
    # Escape embedded single quotes by doubling them.
    s="${s//\'/\'\'}"
    printf "'%s'" "$s"
}

cat > "$DEST/.generation-manifest.yaml" <<EOF
# Auto-generated by generate-mastery.sh
generated_at: $(yq "$TODAY")
topic: $(yq "$TOPIC")
domain: $(yq "$DOMAIN")
hours_per_week: $HOURS_PER_WEEK
target_days: $TARGET_DAYS
dreyfus_level_start: $(yq "$DREYFUS")
ultimate_goal: $(yq "$GOAL")
prior_knowledge: $(yq "$PRIOR")
estimated_hours_to_proficiency: $EST_HOURS_PROF
estimated_hours_to_mastery: $EST_HOURS_MASTERY
sprint_start: $(yq "$TODAY")
sprint_end: $(yq "$END_DATE")
template_source: $(yq "$TEMPLATE_DIR")
defaults_source: $(yq "$DEFAULTS_FILE")
files_substituted: $CHANGED
EOF

# ----- Summary -----
echo "OK Created profile with substitutions in $CHANGED files."
echo
echo "Next steps:"
echo "  1. cd \"$DEST\""
echo "  2. Open 00-orientation/domain-map.md and start filling it out"
echo "  3. Draft KCs in 01-knowledge-components/kc-index.md"
echo "  4. Set initial OKRs in 06-okrs/current-okrs.md"
echo
echo "Sprint window: $TODAY -> $END_DATE ($TARGET_DAYS days)"

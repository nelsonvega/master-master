#!/usr/bin/env python3
"""
generate-mastery.py — Instantiate the Mastery Profile template for a topic.

Clones the mastery-template/ folder, substitutes placeholders, fills in
mastery-profile.yaml with provided metadata, and writes a generation manifest.

Defaults are loaded (lowest → highest priority) from:
    1. Built-in script defaults
    2. mastery-defaults.yaml at one of (first found):
         --config PATH, $MASTERY_DEFAULTS, ./mastery-defaults.yaml,
         <script-dir>/mastery-defaults.yaml, ~/.mastery-defaults.yaml
    3. Command-line flags

Output location (first one set wins):
    --output PATH      → that exact folder is created
    --output-dir DIR   → DIR/mastery-<slug>/ is created
    (neither)          → ./mastery-<slug>/

Usage examples:
    python generate-mastery.py "Options Pricing and Greeks"

    python generate-mastery.py "Options Pricing and Greeks" \\
        --domain "Quantitative Finance" --target-days 60

    python generate-mastery.py "Event-Driven Architecture" \\
        --output D:/projects/event-driven-mastery
"""

from __future__ import annotations

import argparse
import math
import os
import re
import shutil
import sys
from datetime import date, timedelta
from pathlib import Path

DREYFUS_LEVELS = ["Novice", "AdvancedBeginner", "Competent", "Proficient", "Expert"]
TEXT_GLOBS = ("*.md", "*.yaml", "*.yml")

# Built-in defaults. These are the absolute fallback.
BUILTIN_DEFAULTS = {
    "domain": "",
    "hours_per_week": 10,
    "target_days": 90,
    "dreyfus": "Novice",
    "goal": "",
    "prior_knowledge": "",
    "output_dir": ".",
    "output": "",
    "template_dir": "",
}

# Keys we accept in the defaults file (kebab-case mapped to snake_case)
_KEY_ALIASES = {
    "hours-per-week": "hours_per_week",
    "target-days": "target_days",
    "prior-knowledge": "prior_knowledge",
    "output-dir": "output_dir",
    "template-dir": "template_dir",
}

# Keys that should be parsed as int
_INT_KEYS = {"hours_per_week", "target_days"}


def slugify(text: str) -> str:
    s = text.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def find_default_template(script_path: Path) -> Path:
    candidates = [
        script_path.parent.parent / "mastery-template",
        script_path.parent / "mastery-template",
        Path.cwd() / "mastery-template",
    ]
    for c in candidates:
        if c.is_dir():
            return c
    raise FileNotFoundError(
        "Could not locate mastery-template/. Pass --template-dir explicitly."
    )


def find_defaults_file(explicit: str | None, script_path: Path) -> Path | None:
    """Resolve which defaults file to load (first found wins)."""
    candidates: list[Path] = []
    if explicit:
        candidates.append(Path(explicit).expanduser())
    env = os.environ.get("MASTERY_DEFAULTS")
    if env:
        candidates.append(Path(env).expanduser())
    candidates.extend([
        Path.cwd() / "mastery-defaults.yaml",
        script_path.parent / "mastery-defaults.yaml",
        Path.home() / ".mastery-defaults.yaml",
    ])
    for c in candidates:
        if c.is_file():
            return c
    return None


def load_flat_yaml(path: Path) -> dict:
    """Parse a flat key: value YAML file (no nesting, comments allowed)."""
    out: dict = {}
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        # Strip inline comments (only if # is preceded by whitespace; preserves # inside quotes)
        # Simple split on ":" since values won't contain ":" in this file.
        if ":" not in line:
            continue
        key, _, value = line.partition(":")
        key = key.strip()
        value = value.split("#", 1)[0].strip()
        # Unquote
        if (value.startswith('"') and value.endswith('"')) or \
           (value.startswith("'") and value.endswith("'")):
            value = value[1:-1]
        key = _KEY_ALIASES.get(key, key.replace("-", "_"))
        if key in _INT_KEYS and value != "":
            try:
                value = int(value)
            except ValueError:
                print(f"WARNING: defaults file has non-int value for {key}: {value!r}; ignoring.",
                      file=sys.stderr)
                continue
        out[key] = value
    return out


def merge_defaults(builtin: dict, config: dict) -> dict:
    """Layer config on top of builtin (config values win, except empty strings)."""
    merged = dict(builtin)
    for k, v in config.items():
        if k not in merged:
            print(f"WARNING: unknown key in defaults file: {k!r} (ignoring)", file=sys.stderr)
            continue
        # Empty string in config = "use builtin"; non-empty wins
        if v == "" and isinstance(merged[k], str):
            continue
        merged[k] = v
    return merged


def walk_text_files(root: Path):
    for ext in TEXT_GLOBS:
        yield from root.rglob(ext)


def apply_substitutions(path: Path, table: dict[str, str]) -> bool:
    original = path.read_text(encoding="utf-8")
    updated = original
    for needle, value in table.items():
        if value is None:
            continue
        updated = updated.replace(needle, value)
    if updated != original:
        path.write_text(updated, encoding="utf-8", newline="")
        return True
    return False


def fill_yaml_profile(yaml_path: Path, *, topic: str, target_days: int,
                       est_hours_proficiency: int, est_hours_mastery: int,
                       dreyfus: str, today: str) -> None:
    text = yaml_path.read_text(encoding="utf-8")
    text = text.replace("estimated_hours_to_proficiency: 0",
                        f"estimated_hours_to_proficiency: {est_hours_proficiency}")
    text = text.replace("estimated_hours_to_mastery: 0",
                        f"estimated_hours_to_mastery: {est_hours_mastery}")
    text = text.replace("dreyfus_level: Novice", f"dreyfus_level: {dreyfus}")
    text = text.replace('last_assessed: "YYYY-MM-DD"', f'last_assessed: "{today}"')
    text = text.replace(
        'objective: "Achieve proficient-level mastery of [Topic] within 90 days"',
        f'objective: "Achieve proficient-level mastery of {topic} within {target_days} days"',
    )
    yaml_path.write_text(text, encoding="utf-8", newline="")


def fill_okrs(okr_path: Path, *, start: str, end: str, target_days: int, quarter: str) -> None:
    if not okr_path.exists():
        return
    text = okr_path.read_text(encoding="utf-8")
    text = text.replace("- **Start:** YYYY-MM-DD", f"- **Start:** {start}")
    text = text.replace("- **End (90d):** YYYY-MM-DD", f"- **End ({target_days}d):** {end}")
    text = text.replace("- **Quarter:** QX YYYY", f"- **Quarter:** {quarter}")
    okr_path.write_text(text, encoding="utf-8", newline="")


def fill_current_state(dest: Path, *, today: str, dreyfus: str) -> None:
    for rel, level in [
        ("10-current-state/dreyfus-level.md", dreyfus),
        ("10-current-state/kc-mastery-vector.md", None),
    ]:
        p = dest / rel
        if not p.exists():
            continue
        text = p.read_text(encoding="utf-8")
        text = text.replace("Last updated: YYYY-MM-DD", f"Last updated: {today}")
        if level:
            text = text.replace(
                "**[Novice / Advanced Beginner / Competent / Proficient / Expert / Master]**",
                f"**{level}**",
            )
        p.write_text(text, encoding="utf-8", newline="")


def yaml_single_quote(s: str) -> str:
    """Single-quote a YAML scalar so backslashes (Windows paths) survive."""
    return "'" + s.replace("'", "''") + "'"


def write_manifest(dest: Path, **fields) -> None:
    lines = ["# Auto-generated by generate-mastery.py"]
    for k, v in fields.items():
        if isinstance(v, str):
            lines.append(f"{k}: {yaml_single_quote(v)}")
        else:
            lines.append(f"{k}: {v}")
    (dest / ".generation-manifest.yaml").write_text(
        "\n".join(lines) + "\n", encoding="utf-8"
    )


def main(argv: list[str] | None = None) -> int:
    script_path = Path(__file__).resolve()

    # Pre-parse to find --config so we can apply defaults before full parse
    pre = argparse.ArgumentParser(add_help=False)
    pre.add_argument("--config", default=None)
    pre_args, _ = pre.parse_known_args(argv)

    defaults_file = find_defaults_file(pre_args.config, script_path)
    config_defaults = load_flat_yaml(defaults_file) if defaults_file else {}
    defaults = merge_defaults(BUILTIN_DEFAULTS, config_defaults)

    parser = argparse.ArgumentParser(
        description="Generate a fully instantiated Mastery Profile folder for a topic.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument("topic", nargs="?",
                        help="The topic to master (quote multi-word topics).")
    parser.add_argument("--domain", default=defaults["domain"],
                        help=f'Parent domain. (default: {defaults["domain"]!r})')
    parser.add_argument("--hours-per-week", type=int, default=defaults["hours_per_week"],
                        help=f'Hours/week (default: {defaults["hours_per_week"]}).')
    parser.add_argument("--target-days", type=int, default=defaults["target_days"],
                        help=f'Target days to proficiency (default: {defaults["target_days"]}).')
    parser.add_argument("--dreyfus", choices=DREYFUS_LEVELS, default=defaults["dreyfus"],
                        help=f'Starting Dreyfus level (default: {defaults["dreyfus"]}).')
    parser.add_argument("--goal", default=defaults["goal"], help="One-sentence ultimate goal.")
    parser.add_argument("--prior-knowledge", default=defaults["prior_knowledge"],
                        help="One-sentence prior knowledge summary.")
    parser.add_argument("-o", "--output", default=defaults["output"],
                        help="Exact path of the output folder (overrides --output-dir).")
    parser.add_argument("--output-dir", default=defaults["output_dir"],
                        help=f'Parent dir for mastery-<slug>/ (default: {defaults["output_dir"]!r}).')
    parser.add_argument("--template-dir", default=defaults["template_dir"],
                        help="Path to mastery-template/ (auto-detected if empty).")
    parser.add_argument("--config", default=None,
                        help="Path to a defaults file (overrides auto-search).")
    parser.add_argument("--sources", default="",
                        help="Path to a sources YAML file. Its contents replace "
                             "the generated 09-resources/sources-manifest.yaml.")
    parser.add_argument("--force", action="store_true",
                        help="Overwrite destination if it exists.")
    parser.add_argument("--dry-run", action="store_true",
                        help="Show what would happen; make no changes.")
    parser.add_argument("--show-defaults", action="store_true",
                        help="Print resolved defaults and exit.")

    args = parser.parse_args(argv)

    if args.show_defaults:
        src = str(defaults_file) if defaults_file else "(no config file found; using built-ins)"
        print(f"Defaults source: {src}")
        for k, v in defaults.items():
            print(f"  {k}: {v!r}")
        return 0

    if not args.topic:
        parser.error("topic is required (unless using --show-defaults).")

    # ----- Resolve template -----
    template_dir = Path(args.template_dir).expanduser().resolve() if args.template_dir \
        else find_default_template(script_path)
    if not template_dir.is_dir():
        print(f"ERROR: template dir not found: {template_dir}", file=sys.stderr)
        return 2

    # ----- Resolve destination -----
    slug = slugify(args.topic)
    if not slug:
        print("ERROR: topic produced an empty slug.", file=sys.stderr)
        return 2

    if args.output:
        dest = Path(args.output).expanduser().resolve()
    else:
        output_dir = Path(args.output_dir).expanduser().resolve()
        output_dir.mkdir(parents=True, exist_ok=True)
        dest = output_dir / f"mastery-{slug}"

    # ----- Derived values -----
    today = date.today()
    today_str = today.isoformat()
    end_str = (today + timedelta(days=args.target_days)).isoformat()
    est_hours_prof = int(round(args.hours_per_week * args.target_days / 7.0))
    est_hours_mastery = est_hours_prof * 5
    quarter = f"Q{math.ceil(today.month / 3)} {today.year}"

    # ----- Banner -----
    print("Generating Mastery Profile")
    print(f"  Topic:        {args.topic}")
    print(f"  Domain:       {args.domain or '(unset)'}")
    print(f"  Hours/week:   {args.hours_per_week}")
    print(f"  Target days:  {args.target_days}")
    print(f"  Dreyfus:      {args.dreyfus}")
    print(f"  Destination:  {dest}")
    if defaults_file:
        print(f"  Defaults:     {defaults_file}")
    print()

    if dest.exists():
        if args.force and not args.dry_run:
            shutil.rmtree(dest)
        elif args.force and args.dry_run:
            print(f"[dry-run] Would remove existing {dest}")
        else:
            print(f"ERROR: destination already exists: {dest}\n"
                  "Use --force to overwrite.", file=sys.stderr)
            return 1

    if args.dry_run:
        print(f"[dry-run] Would copy {template_dir} → {dest}")
        print("[dry-run] Would substitute placeholders and fill metadata.")
        return 0

    # ----- Copy -----
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(template_dir, dest)

    # ----- Substitutions -----
    substitutions = {
        "[Topic Name]": args.topic,
        "[Parent Domain]": args.domain or "[Parent Domain]",
        '[e.g., "Options Pricing and Greeks"]': f'"{args.topic}"',
        '[e.g., "Software Architecture"]': f'"{args.domain}"' if args.domain
            else '[e.g., "Software Architecture"]',
        '[e.g., "Quantitative Finance"]': f'"{args.domain}"' if args.domain
            else '[e.g., "Quantitative Finance"]',
    }
    if args.goal:
        substitutions["[your motivation — written in plain language]"] = args.goal
    if args.prior_knowledge:
        substitutions['[e.g., "I know Python and basic statistics"]'] = args.prior_knowledge

    changed = sum(1 for f in walk_text_files(dest) if apply_substitutions(f, substitutions))

    fill_yaml_profile(
        dest / "mastery-profile.yaml",
        topic=args.topic, target_days=args.target_days,
        est_hours_proficiency=est_hours_prof, est_hours_mastery=est_hours_mastery,
        dreyfus=args.dreyfus, today=today_str,
    )
    fill_okrs(
        dest / "06-okrs" / "current-okrs.md",
        start=today_str, end=end_str, target_days=args.target_days, quarter=quarter,
    )
    fill_current_state(dest, today=today_str, dreyfus=args.dreyfus)

    # ----- Sources manifest (optional pre-population) -----
    sources_copied_from = ""
    if args.sources:
        src_path = Path(args.sources).expanduser().resolve()
        if not src_path.is_file():
            print(f"ERROR: --sources file not found: {src_path}", file=sys.stderr)
            return 2
        dest_manifest = dest / "09-resources" / "sources-manifest.yaml"
        shutil.copyfile(src_path, dest_manifest)
        sources_copied_from = str(src_path)
        print(f"  Sources:      {src_path}")

    write_manifest(
        dest,
        generated_at=today_str,
        topic=args.topic, domain=args.domain,
        hours_per_week=args.hours_per_week, target_days=args.target_days,
        dreyfus_level_start=args.dreyfus,
        ultimate_goal=args.goal, prior_knowledge=args.prior_knowledge,
        estimated_hours_to_proficiency=est_hours_prof,
        estimated_hours_to_mastery=est_hours_mastery,
        sprint_start=today_str, sprint_end=end_str,
        template_source=str(template_dir),
        defaults_source=str(defaults_file) if defaults_file else "",
        sources_seeded_from=sources_copied_from,
        files_substituted=changed,
    )

    print(f"OK Created profile with substitutions in {changed} files.")
    print()
    print("Next steps:")
    print(f'  1. cd "{dest}"')
    print("  2. Open 00-orientation/domain-map.md and start filling it out")
    print("  3. Draft KCs in 01-knowledge-components/kc-index.md")
    print("  4. Set initial OKRs in 06-okrs/current-okrs.md")
    print()
    print(f"Sprint window: {today_str} -> {end_str} ({args.target_days} days)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

# Mastery Profile Generators

Scripts that instantiate the `mastery-template/` folder for a specific topic.
Pick the one that fits your shell — all three produce identical output.

| Script | Platform | Requires |
|--------|----------|----------|
| `generate-mastery.py` | Any | Python ≥ 3.9 |
| `generate-mastery.ps1` | Windows / pwsh | PowerShell 5+ |
| `generate-mastery.sh` | macOS / Linux / WSL / Git Bash | bash + python3 |

## Two ways to skip repetitive typing

### 1. `mastery-defaults.yaml` — your personal defaults

Edit `mastery-defaults.yaml` once and set whatever you don't want to type each
time. The scripts auto-detect it in this order (first found wins):

1. `--config PATH` flag
2. `MASTERY_DEFAULTS` environment variable
3. `./mastery-defaults.yaml` (current directory)
4. `<script-dir>/mastery-defaults.yaml` (the one shipped in this repo)
5. `~/.mastery-defaults.yaml` (recommended for personal defaults)

Format is a flat YAML — comments and quotes optional:

```yaml
hours_per_week: 12
target_days: 60
dreyfus: AdvancedBeginner
output_dir: "D:/src/mastery"
```

CLI args always win over the config file. To inspect the resolved defaults
without generating anything:

```bash
python scripts/generate-mastery.py --show-defaults
```

### 2. Built-in defaults

If no config file exists, the scripts fall back to:

| Param | Built-in default |
|-------|------------------|
| `hours_per_week` | 10 |
| `target_days` | 90 |
| `dreyfus` | Novice |
| `output_dir` | `.` (current directory) |
| Everything else | empty |

So the minimum invocation is just `<script> "<topic>"`.

## Specifying the output location

Two flags, in order of precedence:

| Flag | What it does | Resulting folder |
|------|--------------|------------------|
| `--output PATH` (`-o`) | Use **exact** path as the output folder | `<PATH>` |
| `--output-dir DIR` | Use `DIR` as the parent; folder name from slug | `<DIR>/mastery-<slug>` |
| (neither) | Defaults to current dir + slug | `./mastery-<slug>` |

PowerShell equivalents are `-Output` and `-OutputDir`.

```bash
# Exact path — folder will be created at D:/projects/my-thing/
python scripts/generate-mastery.py "My Thing" --output D:/projects/my-thing

# Parent-dir mode — folder will be created at D:/projects/mastery-my-thing/
python scripts/generate-mastery.py "My Thing" --output-dir D:/projects
```

## Full parameter reference

| Flag (sh/py) | Flag (ps1) | Default | Purpose |
|--------------|-----------|---------|---------|
| `<topic>` (positional) | `-Topic` | — | Required (unless `--show-defaults`) |
| `--domain` | `-Domain` | "" | Parent domain |
| `--hours-per-week` | `-HoursPerWeek` | 10 | Study hours/week |
| `--target-days` | `-TargetDays` | 90 | Sprint length |
| `--dreyfus` | `-DreyfusLevel` | Novice | Starting level |
| `--goal` | `-UltimateGoal` | "" | One-sentence goal |
| `--prior-knowledge` | `-PriorKnowledge` | "" | Prior-knowledge summary |
| `-o`/`--output` | `-Output` | "" | Exact output folder |
| `--output-dir` | `-OutputDir` | `.` | Parent dir for `mastery-<slug>/` |
| `--template-dir` | `-TemplateDir` | auto | Path to `mastery-template/` |
| `--config` | `-Config` | auto | Defaults file path |
| `--sources` | `-Sources` | "" | Path to a sources YAML file (replaces the stub `09-resources/sources-manifest.yaml`) |
| `--force` | `-Force` | off | Overwrite destination |
| `--dry-run` | `-DryRun` | off | Print plan; change nothing |
| `--show-defaults` | `-ShowDefaults` | off | Print resolved defaults and exit |

## Quick start (after editing your defaults file once)

```bash
# Minimum — uses everything from defaults
python scripts/generate-mastery.py "Options Pricing and Greeks"

# Override just one thing
python scripts/generate-mastery.py "Options Pricing and Greeks" --target-days 120

# Custom output location
python scripts/generate-mastery.py "Options Pricing and Greeks" -o ~/projects/options
```

```powershell
.\scripts\generate-mastery.ps1 "Event-Driven Architecture"
.\scripts\generate-mastery.ps1 "Event-Driven Architecture" -TargetDays 60 -Output D:\projects\eda
```

## What gets substituted

| Placeholder | Replaced with |
|-------------|---------------|
| `[Topic Name]` | The topic you pass |
| `[Parent Domain]` | `--domain` value |
| `[e.g., "..."]` example placeholders | Real values when relevant |
| `[your motivation — ...]` | `--goal` if provided |
| `YYYY-MM-DD` (sprint start, last-updated) | Today's date in OKR + state files only |
| `estimated_hours_to_proficiency: 0` | `hours_per_week × target_days / 7` |
| `estimated_hours_to_mastery: 0` | 5× proficiency estimate |
| `dreyfus_level: Novice` | `--dreyfus` value |
| `QX YYYY` | Current calendar quarter |

Other `YYYY-MM-DD` placeholders are left for the user to fill at the time of
the activity (journal entries, assessments, etc.) — they're not initialized.

## Output layout

```
mastery-<slug>/
├── .generation-manifest.yaml      ← records params + defaults source used
├── README.md
├── mastery-profile.yaml           ← topic, hours, dreyfus, today's date filled
├── 00-orientation/                ← "[Topic Name]" → real topic everywhere
├── 01-knowledge-components/
├── 02-learning-path/
├── 03-mental-models/
├── 04-deliberate-practice/
├── 05-measurement/
├── 06-okrs/                       ← sprint window dates filled
├── 07-transfer-tasks/
├── 08-metacognition/
├── 09-resources/
└── 10-current-state/              ← today's date + starting Dreyfus level
```

## After generation

The scripts only handle mechanical placeholders. You still need to:

1. **`00-orientation/domain-map.md`** — write the actual domain map
2. **`01-knowledge-components/kc-index.md`** — decompose the topic into KCs
3. **`01-knowledge-components/kcs/`** — copy `KC-000-template.md` for each KC
4. **`06-okrs/current-okrs.md`** — sharpen the 5 Key Results for this topic
5. **`07-transfer-tasks/transfer-task-index.md`** — define the 5 transfer tasks

## Re-running

`--force` wipes the destination first. Any work already written there is lost.
To preserve work, rename the folder, use a different `--output` path, or
generate into a new parent via `--output-dir`.

## Troubleshooting

**"Could not locate mastery-template/"** — pass `--template-dir` explicitly,
or set `template_dir:` in your defaults file.

**"unknown key in defaults file"** — check spelling. Both `hours-per-week`
and `hours_per_week` are accepted; other keys must match the table above.

**Bash on macOS** — `date -d` doesn't exist there; the script detects and
falls back to `date -v`. If you hit issues, use the Python version.

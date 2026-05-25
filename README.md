---
noteId: "mastery-system-root-readme"
tags: [mastery, learning, agent-instructions, template, scaffolding]
---

# Mastery Profile System

A reusable system for **planning, executing, and measuring topic mastery** — based on the cognitive-science framework in [`master-plan-agent.md`](./master-plan-agent.md).

This repo contains:

- **`master-plan-agent.md`** — the **canonical knowledge source**: the Mastery Profile schema, mental models (Dreyfus, Bloom, Deliberate Practice, ZPD, KC vector, Forgetting Curve, Transfer), **Sources as first-class inputs (Part 5A)**, KPIs, OKR pattern, and the Template Prompt.
- **`mastery-template/`** — a 45-file scaffold that operationalises the schema. One folder per topic. Includes a full source manifest concept: books, papers, courses, docs, talks, datasets, repositories, people, and communities are all first-class inputs that drive the mastery profile.
- **`scripts/`** — Python / PowerShell / Bash generators that instantiate the template for a specific topic, with `--sources FILE` to pre-seed the source manifest.
- **`run-mastery.bat` / `run-mastery.sh`** — one-click launchers at the repo root that expose every generator parameter (including `SOURCES`) as a variable.
- **`run-viewer.bat` / `run-viewer.sh`** — one-click launchers at the repo root that boot the Mastery Viewer (installs deps the first time, then starts API + web).
- **`mastery-viewer/`** — React + Express landing-page app that auto-discovers every mastery profile under a configurable root and renders Overview / KCs / Path / Sources / Files tabs.
- **`mastery-mcp/`** — Model Context Protocol server. Installs as a `mastery-mcp` console script that any MCP client (Claude Desktop, Claude Code, Continue, Cursor) can spawn to read profiles, run the generator, replace source manifests, and follow `AGENT-FILL-FROM-SOURCE.md` — from anywhere on the machine. Shares its root config with the viewer.
- **`Dockerfile` + `docker-compose.yml`** — production deployment. One image bundles the Express API + built React frontend + Python generator on port 3001. Bind-mount any folder as `/data` to expose your profiles to the container. Full guide in [`DOCKER.md`](./DOCKER.md): `cp .env.example .env && docker compose up -d --build`.

---

## ⚡ For AI Agents — How to Use This Repo

> **This section is the operational instruction set for future Claude / agent sessions invoked against this repository.** Read this end-to-end before acting.

### Mental model in one paragraph

A user wants to master a topic. The framework in `master-plan-agent.md` says mastery is a **measurable, multi-dimensional state** decomposed into Knowledge Components (KCs), tracked across four dimensions (Acquisition / Retention / Application / Transfer), and progressed through six phases (Orientation → Foundation → Practice → Challenge → Integration → Transfer). The `mastery-template/` is a folder representation of that schema; the `scripts/` produce instances of it. **Your job is to help the user move from "I want to master X" to a populated, actionable Mastery Profile folder.**

### Step-by-step protocol when a user requests a mastery profile

#### 1. Read the canonical report first
If you have not already, read [`master-plan-agent.md`](./master-plan-agent.md) — especially **Part 5 (Schema)** and **Part 6 (Template Prompt)**. Everything else in this repo derives from it. Do not skip; cached knowledge of "how mastery learning works" is not a substitute for this specific framework's terminology and KPIs.

#### 2. Gather the required inputs
Ask the user for these (some have defaults — see [`scripts/README.md`](./scripts/README.md)). Don't ask for them one-by-one; offer the table and let them fill what they want.

| Input | Required? | Built-in default | Notes |
|------|-----------|-----------------|-------|
| **Topic** | yes | — | Multi-word topics OK; quote them on the shell |
| Domain | optional | `""` | Parent field (e.g., "Quantitative Finance") |
| Hours/week | optional | 10 | The user's actual available study time |
| Target days | optional | 90 | Sprint length |
| Starting Dreyfus level | optional | Novice | Novice / AdvancedBeginner / Competent / Proficient / Expert |
| Ultimate goal | optional | `""` | One sentence — drives motivation copy in `domain-map.md` |
| Prior knowledge | optional | `""` | One sentence — sets prerequisite calibration |
| Output location | optional | `./mastery-<slug>` | See "Specifying output" in scripts README |
| **Sources** | **strongly preferred** | template stub | Books, papers, courses, docs, talks, datasets, repos, people, communities the user wants to consume. Pass via `--sources FILE`. See Part 5A of `master-plan-agent.md` |

If the user has a `mastery-defaults.yaml` (in `scripts/`, `~`, or via `--config`), you only need to gather what differs from it. Run `--show-defaults` first to see what's already set.

**On sources:** the user often *won't* have a curated list. That's where you add value. If they only say "I have Hull's textbook," you should propose 5–10 additional sources spanning all relevant types (papers, courses, docs, datasets) and write them into a YAML file that the user can review before generation. Then run with `--sources that-file.yaml`. **Every required KC must be covered by at least one primary source** (this is the load-bearing invariant from Part 5A).

#### 3. Pick the right script (do NOT manually copy files)

| Platform / shell | Script |
|------------------|--------|
| Any (preferred — most robust) | `python scripts/generate-mastery.py` |
| Windows PowerShell | `.\scripts\generate-mastery.ps1` |
| macOS / Linux / WSL / Git Bash | `./scripts/generate-mastery.sh` |

The Python version has no shell dependencies and works on every platform — prefer it unless the user explicitly wants PowerShell.

**Do not** `cp -R mastery-template ...` manually. The script performs substitutions, fills `mastery-profile.yaml`, stamps dates, computes hours, and writes a generation manifest. Manual copies skip all of that.

#### 4. Run with the smallest invocation that satisfies the user's request

Avoid bloat. If the user said "make me a mastery profile for X", just `<script> "X"` is correct — let defaults handle the rest. Add flags only for things the user actually specified.

```bash
# Minimum
python scripts/generate-mastery.py "Reinforcement Learning"

# User specified target window
python scripts/generate-mastery.py "Reinforcement Learning" --target-days 120

# User specified an exact output location
python scripts/generate-mastery.py "Reinforcement Learning" -o ~/projects/rl-mastery
```

#### 5. After the script runs, do the substantive work the script can't

The script handles mechanical placeholders. The high-value work — and where you should help the user — is the *content*. Walk them through this order:

| Order | File | Your contribution as an agent |
|------|------|------------------------------|
| 1 | `00-orientation/domain-map.md` | Help map sub-areas, candidate KCs, authorities (use Part 6 §1 of `master-plan-agent.md`) |
| 2 | `01-knowledge-components/kc-index.md` + `kcs/*.md` | Propose 10–25 KCs with types (conceptual/procedural/strategic/metacognitive), Bloom targets, difficulty, dependencies (use Part 6 §1) |
| 3 | `01-knowledge-components/kc-dependency-graph.md` | Generate the Mermaid graph + topological layers |
| 4 | `03-mental-models/mental-models-index.md` + `models/*.md` | Identify 5–7 domain-specific mental models (Part 6 §6) |
| 5 | `00-orientation/mastery-definition.md` | Refine the mastery declaration criteria to be topic-specific (Part 6 §2) |
| 6 | `02-learning-path/phase-*.md` | Map KCs to phases; pick resources per phase (Part 6 §3) |
| 7 | `06-okrs/current-okrs.md` | Sharpen KRs to be topic-specific and measurable (Part 6 §5) |
| 8 | `07-transfer-tasks/transfer-task-index.md` + `tasks/*.md` | Design 5 transfer tasks (3 near, 2 far) (Part 6 §8) |
| 9 | `04-deliberate-practice/practice-plan.md` | Design topic-specific drills (Part 6 §7) |
| 10 | `09-resources/{books,papers,courses,docs,talks,datasets,repositories,tools,communities}.md` + `sources-manifest.yaml` | Curate real, current sources. Every entry must cite which KCs it covers (Part 5A invariant). |

The user does not have to do all 10 immediately. The minimum to get them moving is **1 → 2 → 7**. Everything else can grow incrementally.

#### 6. Use the Template Prompt from Part 6 of the canonical report

`master-plan-agent.md` Part 6 contains a ready-made prompt for generating the substantive content. **Use it as your internal scaffold** when populating the generated folder — it has 10 sections that map exactly to the work above. You can paraphrase, but do not invent your own structure when the canonical one fits.

#### 6a. Filling a profile from a specific source — use `AGENT-FILL-FROM-SOURCE.md`

When the user hands you a **book / paper / course / doc / talk** and says "go through this and fill out the profile," **do not** improvise. Every generated mastery folder ships with [`AGENT-FILL-FROM-SOURCE.md`](./mastery-template/AGENT-FILL-FROM-SOURCE.md) — an 8-step protocol that walks you through:

```
0. Orient yourself in the existing profile
1. Register the source in sources-manifest.yaml
2. Read the source with intent (three passes)
3. Extract Knowledge Components atomically
4. Place KCs into phases, link them in the dep graph
5. Generate practice items + flashcards per KC
6. Write a source-notes file (SRC-NNN-notes.md)
7. Audit source ↔ KC coverage
8. Report what was touched and what needs human decisions
```

The protocol includes hard constraints (never invent claims, never duplicate KCs, never declare mastery), an ambiguity-handling table, anti-patterns to avoid, a calibration checklist, and a required structured-report format for hand-off back to the user. **Open that file before consuming any source.**

#### 7. What NOT to do

| Don't | Why |
|------|-----|
| Edit `mastery-template/` to add topic-specific content | It's the source; mutating it pollutes future generations. Edit the *generated* folder. |
| Generate without a topic | Script will error. Ask the user. |
| Use `--force` without confirming | It wipes the destination. If the folder might have user work in it, ask. |
| Manually create the folder structure | The script is faster and consistent. Always use it. |
| Stop at "the folder is generated" | The mechanical scaffold is ~10% of the value. The content is the other 90%. Offer to help populate it. |
| Replace `YYYY-MM-DD` placeholders in journal/assessment files | Those are meant to be filled at the time of the activity, not at generation. The script intentionally leaves them. |
| Promise mastery in 90 days | The report is explicit: 90 days targets **proficiency**, not mastery. Mastery is 200–2000+ hours. |

#### 8. Worked example (canonical agent flow)

> User: "Help me master event-driven architecture in the next 60 days, 10 hours/week, I'm a backend dev with 5 years of REST experience."

Agent actions:
1. Read `master-plan-agent.md` if not yet seen this session.
2. Inputs collected from user message: topic="Event-Driven Architecture", target_days=60, hours_per_week=10, prior_knowledge="5 years REST backend", dreyfus="Competent" (inferred from experience — confirm with user before assuming).
3. Run: `python scripts/generate-mastery.py "Event-Driven Architecture" --target-days 60 --dreyfus Competent --prior-knowledge "5 years REST backend"`
4. Open the generated `00-orientation/domain-map.md`. Propose sub-areas: messaging brokers, event schemas & versioning, idempotency, sagas / process managers, CQRS, eventual consistency, observability for event flows, failure modes.
5. Open `01-knowledge-components/kc-index.md`. Propose ~15 KCs across the sub-areas, each with type, Bloom target, difficulty, dependencies.
6. Open `06-okrs/current-okrs.md`. Sharpen each KR with measurable, topic-specific outcomes.
7. Stop and let the user review before going deeper. Mastery is the user's journey — you scaffold, they decide.

---

## 👤 For Human Users

### Quick start

```bash
# 1. (Optional) Set personal defaults so you don't type them every time
$EDITOR scripts/mastery-defaults.yaml
#   set hours_per_week, target_days, dreyfus, output_dir, etc.

# 2. Generate a profile (Python — works everywhere)
python scripts/generate-mastery.py "Options Pricing and Greeks"

# 3. Open the new folder
cd mastery-options-pricing-and-greeks/

# 4. Start at 00-orientation/domain-map.md and work through the numbered folders
```

PowerShell equivalent:

```powershell
.\scripts\generate-mastery.ps1 "Options Pricing and Greeks"
```

### The end-to-end workflow

```
                        ┌──────────────────────────────┐
                        │  master-plan-agent.md        │  ← canonical knowledge
                        │  (read once for context)     │
                        └──────────────┬───────────────┘
                                       │
                        ┌──────────────▼───────────────┐
                        │  mastery-template/           │  ← source scaffold
                        │  (don't edit — it's read-only │     (treat as read-only)
                        │   in spirit; edit copies)    │
                        └──────────────┬───────────────┘
                                       │
                        ┌──────────────▼───────────────┐
                        │  scripts/generate-mastery.*  │  ← instantiate per topic
                        │  + mastery-defaults.yaml     │
                        └──────────────┬───────────────┘
                                       │
                        ┌──────────────▼───────────────┐
                        │  mastery-<topic>/            │  ← your live profile
                        │  - fill in 00 → 10 folders   │
                        │  - run weekly reviews        │
                        │  - update kc-mastery-vector  │
                        │  - run 90-day OKR sprints    │
                        └──────────────────────────────┘
```

### Daily / weekly / monthly cadence (post-generation)

| Cadence | Action | File |
|---------|--------|------|
| Daily | Spaced-repetition reviews + 1 deliberate-practice session | `04-deliberate-practice/practice-plan.md` |
| Daily | Journal entry | `08-metacognition/journal/` (copy template) |
| Weekly | KR progress + calibration check | `06-okrs/reviews/weekly-review-template.md` |
| Weekly | Update KC mastery vector | `10-current-state/kc-mastery-vector.md` |
| Monthly | Full scorecard recompute + monthly review | `05-measurement/mastery-scorecard.md`, `06-okrs/reviews/monthly-review-template.md` |
| Quarterly | Transfer-task battery + sprint review | `07-transfer-tasks/`, `06-okrs/reviews/90-day-review-template.md` |

### Usage recipes

```bash
# Topic only — uses your defaults file for everything else
python scripts/generate-mastery.py "Distributed Consensus"

# Custom sprint window
python scripts/generate-mastery.py "Distributed Consensus" --target-days 120

# Pin output to an exact folder (e.g., inside an existing projects dir)
python scripts/generate-mastery.py "Distributed Consensus" -o ~/projects/raft-mastery

# Regenerate over an existing folder (wipes it first)
python scripts/generate-mastery.py "Distributed Consensus" --force

# Preview what would happen without writing files
python scripts/generate-mastery.py "Distributed Consensus" --dry-run

# Inspect what defaults are currently resolved
python scripts/generate-mastery.py --show-defaults

# Use a custom defaults file for a one-off generation
python scripts/generate-mastery.py "Distributed Consensus" --config ./project-defaults.yaml

# Pre-seed the source manifest (books, papers, courses, etc.) from a file
python scripts/generate-mastery.py "Distributed Consensus" --sources ./my-sources.yaml
```

### Source-driven mastery — bring your own inputs

A Mastery Profile is only as good as its sources. The system treats sources
(books, papers, courses, docs, talks, datasets, repositories, people,
communities) as **first-class inputs** — every required KC must cite at least
one primary source (see Part 5A of `master-plan-agent.md`).

**To pre-populate the source manifest**, build a YAML file matching the
schema in `mastery-template/09-resources/sources-manifest.yaml` and pass
it with `--sources`:

```yaml
# my-sources.yaml
sources:
  - id: SRC-001
    type: book
    title: "Designing Data-Intensive Applications"
    authors: ["Martin Kleppmann"]
    year: 2017
    isbn: "978-1449373320"
    difficulty: 4
    depth: intermediate
    covers_kcs: [KC-001, KC-002, KC-005]
    status: queued
  - id: SRC-002
    type: paper
    title: "In Search of an Understandable Consensus Algorithm (Raft)"
    authors: ["Ongaro", "Ousterhout"]
    year: 2014
    url: "https://raft.github.io/raft.pdf"
    covers_kcs: [KC-003, KC-004]
    status: queued
```

Then:

```bash
python scripts/generate-mastery.py "Distributed Consensus" --sources my-sources.yaml
```

The file is copied into `09-resources/sources-manifest.yaml` of the generated
folder. From there:
- Each KC file (`01-knowledge-components/kcs/KC-NNN-*.md`) cites its sources
- Raw materials (PDFs, notes, transcripts, notebooks) go under `09-resources/sources/`
- The coverage audit at the bottom of the manifest flags KCs with zero or thin source coverage

**No sources to declare?** Skip the flag — the template ships with a stub
manifest and per-type roster files (books.md, papers.md, courses.md, docs.md,
talks.md, datasets.md, repositories.md, tools.md, communities.md). Fill them
in as you discover sources. Or delegate this to an agent: ask "propose a
starter source set covering every required KC" and review its output before
generation.

PowerShell mirrors of the same:

```powershell
.\scripts\generate-mastery.ps1 "Distributed Consensus"
.\scripts\generate-mastery.ps1 "Distributed Consensus" -TargetDays 120
.\scripts\generate-mastery.ps1 "Distributed Consensus" -Output D:\projects\raft-mastery
.\scripts\generate-mastery.ps1 -ShowDefaults
```

See [`scripts/README.md`](./scripts/README.md) for the full parameter reference and precedence rules.

---

## Repository layout

```
master-master/
├── README.md                       ← you are here — start point for humans + agents
├── master-plan-agent.md            ← THE canonical report (read first if you're new)
│
├── mastery-template/               ← source scaffold (read-only in spirit)
│   ├── README.md                   ← how the template is structured
│   ├── mastery-profile.yaml        ← Part 5 schema (filled by script per topic)
│   ├── 00-orientation/             ← topic identity, prereqs, mastery definition
│   ├── 01-knowledge-components/    ← KC index, dependency graph, per-KC files
│   ├── 02-learning-path/           ← Phase 0 → 5
│   ├── 03-mental-models/           ← 5–7 frameworks per domain
│   ├── 04-deliberate-practice/     ← practice plan, SRS schedule, drill template
│   ├── 05-measurement/             ← KPIs, scorecard, retention, rubric
│   ├── 06-okrs/                    ← 90-day OKR + weekly/monthly/90-day reviews
│   ├── 07-transfer-tasks/          ← mastery-proof tasks (near + far)
│   ├── 08-metacognition/           ← reflection prompts, calibration log, journal
│   ├── 09-resources/               ← SOURCE-DRIVEN: books, papers, courses, docs,
│   │                                   talks, datasets, repositories, tools, communities;
│   │                                   sources-manifest.yaml (canonical); sources/ (raw files)
│   └── 10-current-state/           ← live Dreyfus level, KC vector, score log
│
└── scripts/
    ├── README.md                   ← parameter & precedence reference (operational)
    ├── generate-mastery.py         ← cross-platform (recommended)
    ├── generate-mastery.ps1        ← Windows / PowerShell
    ├── generate-mastery.sh         ← bash / macOS / Linux / WSL
    └── mastery-defaults.yaml       ← edit once for personal defaults
```

---

## How `master-plan-agent.md` maps to this system

A quick agent-and-user crib for where each part of the canonical report lives in the operational scaffold:

| In `master-plan-agent.md` | Where it lives in the system |
|--------------------------|------------------------------|
| Part 1 (Mental Models: Dreyfus, Bloom, Deliberate Practice, ZPD, KC Vector, Forgetting Curve, Transfer) | Referenced inline across templates; embodied in `03-mental-models/`, `10-current-state/dreyfus-level.md` |
| Part 2 (Phase architecture, Phases 0 → 5) | `02-learning-path/phase-0..5-*.md` |
| Part 3 (KPIs across 4 dimensions, Mastery Scorecard) | `05-measurement/kpis.md`, `05-measurement/mastery-scorecard.md` |
| Part 4 (OKR sprint structure) | `06-okrs/current-okrs.md` + `06-okrs/reviews/` |
| Part 5 (Mastery Profile schema YAML) | `mastery-profile.yaml` (at the root of every generated folder) |
| **Part 5A (Sources as first-class inputs)** | `09-resources/sources-manifest.yaml`, `09-resources/sources/`, per-type files (books / papers / docs / talks / datasets / repositories / courses / tools / communities), and the `sources:` field on every KC |
| Part 6 (Template Prompt — 11 sections including SOURCES PROVIDED + Source Manifest) | Maps to folders 00–10. Use this prompt as the agent's content-population scaffold. |
| Part 7 (Mental model reference table) | `03-mental-models/mental-models-index.md` cross-domain section |

When in doubt, **the canonical report wins** — both for humans and agents. The scaffold is an operational projection of it.

---

## Maintenance notes

- The template ships in `mastery-template/`. Improvements to the template should be made there and become available to all future generations. **Do not** edit template files inside a generated `mastery-<topic>/` folder thinking it will propagate — it won't.
- If the schema in `master-plan-agent.md` evolves (new dimension, new phase), update three places: the report, the matching file in `mastery-template/`, and the substitution logic in the three scripts.
- `mastery-defaults.yaml` is user-personal. It should not be committed with your actual hours/goals if this repo is shared — keep `~/.mastery-defaults.yaml` for that case.

---

## TL;DR

- **Humans:** edit `scripts/mastery-defaults.yaml` once, then `python scripts/generate-mastery.py "<topic>"`.
- **Agents:** read `master-plan-agent.md`, run the script (don't copy by hand), then help the user populate the generated folder using Part 6 of the report as your content scaffold.
- **System invariant:** `master-plan-agent.md` is the source of truth → `mastery-template/` operationalises it → `scripts/` instantiate it → `mastery-<topic>/` is where the actual work happens.

---
noteId: "mastery-template-readme"
tags: [mastery, template, learning, scaffolding]
---

# Mastery Template

A reusable scaffold for building a **Mastery Profile** for any topic, derived from `master-plan-agent.md`. Copy this folder, rename it to your topic (e.g., `mastery-options-pricing/`), and fill in each file in order.

> **Handing this to an AI agent (or a rigorous human) to populate from a book / paper / course?** Point them at [`AGENT-FILL-FROM-SOURCE.md`](./AGENT-FILL-FROM-SOURCE.md) — it's a step-by-step protocol that gets a single source consumed and converted into KCs, drills, flashcards, transfer tasks, and a source-notes file, with explicit coverage audits and a final structured report.

## How to Use

1. **Start at `00-orientation/domain-map.md`** — define the topic, prerequisites, and time budget.
2. **Decompose into KCs** in `01-knowledge-components/` — one file per Knowledge Component.
3. **Plan the path** through `02-learning-path/` — phases 0 → 5.
4. **Identify mental models** in `03-mental-models/`.
5. **Design deliberate practice** in `04-deliberate-practice/`.
6. **Set up measurement** in `05-measurement/` — KPIs, scorecard, retention schedule.
7. **Commit to OKRs** in `06-okrs/` for a 90-day sprint.
8. **Define transfer tasks** in `07-transfer-tasks/` — the ultimate mastery test.
9. **Run metacognition** in `08-metacognition/` — weekly reflection + calibration.
10. **Curate resources** in `09-resources/`.
11. **Track current state** in `10-current-state/` — your live dashboard.
12. **Keep `mastery-profile.yaml` updated** — the canonical machine-readable profile.

## Folder Index

| Folder | Purpose |
|--------|---------|
| `00-orientation/` | Topic definition, prerequisites, mastery declaration criteria |
| `01-knowledge-components/` | Atomic KC files + dependency graph |
| `02-learning-path/` | Phase-by-phase plan (Phase 0 → Phase 5) |
| `03-mental-models/` | Core frameworks/mental models for the domain |
| `04-deliberate-practice/` | Drills, session structure, spaced-repetition schedule |
| `05-measurement/` | KPIs, mastery scorecard, retention tracking, rubrics |
| `06-okrs/` | Current OKRs + weekly/monthly/90-day review templates |
| `07-transfer-tasks/` | Novel-context tasks that prove mastery via transfer |
| `08-metacognition/` | Reflection prompts, calibration log, journal |
| `09-resources/` | Books, courses, tools, communities |
| `10-current-state/` | Live Dreyfus level, KC mastery vector, scorecard log |
| `mastery-profile.yaml` | Canonical YAML profile (the schema from Part 5) |

## Mastery Declaration Criteria (default)

A topic is declared **mastered** when ALL of the following hold:

- ≥ 100% of required KCs at ≥ 0.85 mastery probability
- ≥ 85% accuracy at 30-day retention check
- ≥ 80% success on application projects (rubric-scored)
- ≥ 70% success on far-transfer tasks
- Metacognitive calibration error ≤ 0.10
- Overall Mastery Score ≥ 85%

Adjust thresholds per topic in `00-orientation/mastery-definition.md`.

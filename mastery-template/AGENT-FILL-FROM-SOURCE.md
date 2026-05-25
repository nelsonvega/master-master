---
noteId: "652da3a0586f11f1afcc8fb24c7595a4"
tags: []

---

# Agent Protocol: Fill a Mastery Profile From a Source

> **For AI agents (or rigorous human readers) handed a book, paper, course, or any other source artefact.** Your job is to consume the source and populate the relevant sections of this Mastery Profile so the next learner picks up real knowledge — not your re-summary of the source.
>
> This file is the **canonical workflow**. Follow it in order. Reference [`../master-plan-agent.md`](../master-plan-agent.md) (especially Parts 3, 5, 5A, 6) for the underlying schema.

---

## TL;DR

```
0.  Orient yourself in the existing profile
1.  Register the source in sources-manifest.yaml
2.  Read the source with intent (three passes)
3.  Extract Knowledge Components atomically
4.  Place KCs into phases, link them in the dep graph
5.  Generate practice items + flashcards per KC
6.  Write a source-notes file
7.  Audit source ↔ KC coverage
8.  Report what was touched and what needs human decisions
```

Eight steps. Each touches specific files. Do not skip; do not reorder.

---

## Inputs You Need Before Starting

| Input | Where it lives |
|-------|----------------|
| The source artefact (PDF / URL / video / repo / etc.) | Wherever you can read it from |
| This profile folder | The folder containing this file (`AGENT-FILL-FROM-SOURCE.md`) |
| The canonical framework | [`../master-plan-agent.md`](../master-plan-agent.md) — read Parts 3, 5, 5A, 6 at minimum |
| Existing profile state | `mastery-profile.yaml`, `01-knowledge-components/kc-index.md`, `09-resources/sources-manifest.yaml` |

If any of those are missing, stop and flag it to the user. Do not invent a profile structure.

---

## Step 0 — Orient

Before you touch anything, read these in order and write a 5-line mental summary:

1. **`README.md`** in this folder — what the template is for.
2. **`mastery-profile.yaml`** — what's already declared: topic, domain, required KCs, current mastery vector.
3. **`00-orientation/domain-map.md`** — current scope and sub-areas.
4. **`01-knowledge-components/kc-index.md`** — every KC already declared (so you do not duplicate).
5. **`09-resources/sources-manifest.yaml`** — every source already declared (so you do not duplicate).

**Anti-pattern:** writing new KCs that overlap with existing ones. If a KC already exists for a concept this source covers, **update the existing KC** (add this source to its `sources:` list, add a practice item) — do not create a parallel one.

---

## Step 1 — Register the Source

Update **`09-resources/sources-manifest.yaml`** with a new entry. Pick the next available `SRC-NNN` id (one higher than the current maximum).

```yaml
- id: SRC-NNN                    # next free id
  type: book                     # book | paper | course | doc | talk | dataset | repository | person | community
  title: "[exact title]"
  authors: ["[author(s)]"]
  year: 0000
  isbn: ""                       # books only; otherwise omit
  doi: ""                        # papers only; otherwise omit
  url: ""                        # canonical link
  difficulty: 3                  # 1–5; calibrate honestly to a learner at the profile's Dreyfus level
  depth: intermediate            # introductory | intermediate | advanced | reference
  covers_kcs: []                 # FILL THIS AFTER STEP 3 — leave [] for now
  status: reading                # change to active/done as you progress
  estimated_hours: 0             # your honest guess for full consumption
  actual_hours: 0                # fill at the end
  notes: ""
  local_path: ""                 # optional; relative to sources/
```

Also add a row to the relevant per-type file:

| Source type | File to update |
|-------------|----------------|
| book | `09-resources/books.md` |
| paper | `09-resources/papers.md` |
| course | `09-resources/courses.md` |
| doc | `09-resources/docs.md` |
| talk / video / podcast | `09-resources/talks.md` |
| dataset | `09-resources/datasets.md` |
| repository | `09-resources/repositories.md` |
| person | `09-resources/communities.md` (the "Mentor / Expert Candidates" table) |
| community | `09-resources/communities.md` |

**The source-type files are human-readable projections of the manifest. Keep them in sync.**

---

## Step 2 — Read With Intent (Three Passes)

The depth of consumption depends on source type. Default protocol:

### 2a. Skim (10–30 min for a book; 10 min for a paper; 5 min for a talk)
Goal: build the table of contents in your head. **Do not extract KCs yet.**
- For a **book**: TOC, preface, introduction, every chapter intro, conclusion, index. Note recurring terms.
- For a **paper**: title, abstract, intro, section headers, figures, conclusion. Note unfamiliar terms and the central claim.
- For a **course**: syllabus, week-by-week structure, capstone, prerequisites.
- For a **talk/video**: title, speaker bio, summary if available, scroll the transcript / timestamps.

Output of this pass: a one-paragraph **thesis of the source** ("This source teaches X by doing Y, organised around Z").

### 2b. Active read (most of the time)
Go front-to-back with annotation. As you go, capture in a working scratchpad:
- **Definitions** — new terminology
- **Claims** — non-trivial assertions, especially with proofs/evidence
- **Methods** — procedures the author teaches
- **Mental models** — frameworks the author uses to organise the domain
- **Worked examples** — concrete instantiations
- **Errors/misconceptions** the author calls out

Use the **`09-resources/sources/SRC-NNN-notes.md`** file (you'll create it in Step 6) as the home for this output, even if you write rough notes that you later cull.

### 2c. Synthesise (after 2b)
Produce, in your own words:
- A **3-sentence summary** of the whole source.
- A list of **5 key ideas** you'd recite from memory in a year.
- A list of **dangerous misreadings** — what a careless reader would take away wrongly.

---

## Step 3 — Extract Knowledge Components

This is where you turn the source into mastery.

### 3.1 The atomic principle
**One concept that the learner should be able to do or explain = one KC.** Not one chapter. Not one section. The unit of mastery is the smallest verifiable thing.

A chapter on Bayesian inference probably yields 4–10 KCs, not one:
- "Define a likelihood function"
- "Apply Bayes' rule to a discrete-hypothesis problem"
- "Choose a conjugate prior for a Binomial likelihood"
- "Compute a posterior credible interval"
- "Diagnose when a prior is inappropriately informative"
- …

### 3.2 For each candidate KC
Decide whether it already exists in `kc-index.md`.

- **Already exists** → update the existing KC file:
  - Add this `SRC-NNN` to the `sources` list in the file's frontmatter and the Sources section table.
  - Add at least one practice item drawn from the source.
  - Bump `estimated_hours` if this source reveals additional depth.
- **New KC** → continue with 3.3.

### 3.3 Add to the KC index
Append a row to **`01-knowledge-components/kc-index.md`** with:

| Field | How to fill |
|------|------------|
| `id` | next free `KC-NNN` |
| `name` | crisp, action-oriented ("Apply Bayes' rule to a discrete hypothesis"), not "Bayesian inference" |
| `type` | `conceptual` (knowing that) / `procedural` (knowing how) / `strategic` (knowing when) / `metacognitive` (knowing about knowing) |
| `bloom_level_target` | `Apply` for most procedural; `Analyze`/`Evaluate` for diagnostic skills; `Create` for synthesis |
| `difficulty` | 1–5, calibrated to a learner at this profile's Dreyfus level |
| `depends_on` | KC ids that must be at threshold first — be honest about prerequisites |
| `mastery_threshold` | usually `0.85` (the framework default) — only deviate with explicit justification |
| `status` | `not started` |

### 3.4 Create the per-KC file
Copy **`01-knowledge-components/kcs/KC-000-template.md`** to `kcs/KC-NNN-<short-name>.md` and fill **every section**:

| Section | What goes in |
|--------|---------------|
| Frontmatter | id, name, type, bloom, difficulty, depends_on, mastery_threshold, estimated_hours, sources: [SRC-NNN] |
| **What This KC Is** | One paragraph — what must the learner do/know? Concrete enough to test. |
| **Why It Matters** | What downstream KCs depend on this? What real problems does it unlock? |
| **Observable Mastery Criteria** | 3–5 behaviours that prove the KC. Each must be testable. Avoid "understand X". |
| **Worked Example** | One concrete instance, end-to-end (inputs → reasoning → output). Use a non-toy example. |
| **Common Misconceptions** | 2–3 wrong intuitions a learner brings. Pair each with the correction. |
| **Practice Items** | 3+ problems that hit the KC at the target Bloom level. |
| **Sources** | Table with `SRC-NNN`, type, title, primary/supplemental, why-this-source. |

**Always cite the source.** Every claim that came from this source gets an inline `(SRC-NNN, p. NN)` reference. Never paraphrase the author without attribution.

### 3.5 Update the dependency graph
Open **`01-knowledge-components/kc-dependency-graph.md`** and:
- Add the new KC to the Mermaid graph.
- Add the dependency arrows.
- Re-compute topological layers if the new KC changes them.
- Update the Critical Path if relevant.

### 3.6 Close the loop on the source manifest
Go back to **`09-resources/sources-manifest.yaml`** and fill in `covers_kcs:` for `SRC-NNN` with the list of KCs you just added or updated. This is the load-bearing invariant of Part 5A — **every required KC must have a primary source, and every source must declare what it covers.**

---

## Step 4 — Place KCs Into the Learning Path

Each new KC belongs in exactly one **phase** as its initial target. Use this heuristic:

| KC characteristic | Phase to place it in |
|-------------------|----------------------|
| No prerequisites; foundational vocabulary | **Phase 1 — Foundation Building** |
| Pattern recognition on standard problems | **Phase 2 — Structured Practice** |
| Targeted, difficult, error-rate-driving | **Phase 3 — Deliberate Challenge** |
| Integration of 3+ other KCs | **Phase 4 — Integration & Fluency** |
| Novel-context application | **Phase 5 — Transfer & Extension** |

Open **`02-learning-path/phase-N-*.md`** for the chosen phase and add the KC to the **Target KCs** checklist.

If the source introduces a **mental model** explicitly (the author frames the domain using a particular lens), add it to **`03-mental-models/mental-models-index.md`** and create a per-model file from `models/model-template.md`.

---

## Step 5 — Generate Practice Material

For each new KC produce all of the following:

### 5.1 Flashcards (3–5 per KC)
Add to **`04-deliberate-practice/spaced-repetition-schedule.md`** under a per-KC subsection, or — preferred — to a dedicated deck file the user imports into their SRS tool. Each card must:

- Target a level **above Remember** (no pure recall — always reasoning or application).
- Be atomic (one fact / one decision / one inference per card).
- Be self-contained (no "as discussed earlier").
- Cite the source on the back: `(SRC-NNN)`.

### 5.2 Deliberate-practice drills (1–2 per KC)
For the **hardest** new KCs (difficulty ≥ 4), copy **`04-deliberate-practice/drills/drill-template.md`** to `drills/D-NNN-<short-name>.md` and fill it. Each drill is one focused 20-minute exercise that targets a single weakness.

### 5.3 Transfer task (1 per cluster of KCs)
If the source teaches a coherent cluster (say, 4+ KCs in the same sub-area), design one transfer task that requires applying all of them in a novel context. Copy `07-transfer-tasks/tasks/task-template.md` to `tasks/T-NNN-<short-name>.md`.

A transfer task is **not** "do the chapter exercise" — that's near-near transfer. A good transfer task has surface features that differ from any example in the source.

---

## Step 6 — Source Notes File

Create **`09-resources/sources/SRC-NNN-notes.md`** using the structure from `sources/README.md`:

```markdown
# Notes — SRC-NNN — [Source Title]

## Three-Sentence Summary
[The whole source compressed to 3 sentences. Re-write if you can't.]

## KCs Updated
- KC-NNN  (new)         — added; primary source
- KC-MMM  (updated)     — added drill from chapter 7
- ...

## Five Key Ideas
1. ...
2. ...
3. ...
4. ...
5. ...

## Flashcards Generated
- KC-NNN: 5 cards
- KC-MMM: 3 cards
- Total: NN

## Mental Models Identified
- [Model name] — added to mental-models-index.md
- ...

## Onward Pointers
- Citations / references worth following: ...
- Open questions for the learner: ...

## Verdict
- Worth re-reading? [yes/no — why]
- Recommend to other learners of this topic? [yes/no]
- Difficulty calibration vs my initial guess: [matched / harder / easier]
```

This file is **the canonical record** of what came out of consuming this source. If anyone (including future-you) wants to know what SRC-NNN contributed, they read this file first.

---

## Step 7 — Coverage Audit

Open **`09-resources/sources-manifest.yaml`** and walk the `coverage:` block:

```yaml
coverage:
  uncovered_kcs: []             # KCs in mastery_definition.required_kcs with zero sources citing them
  thin_coverage_kcs: []         # KCs covered by exactly one source
```

- For each `KC-XXX` in `mastery_profile.yaml` → `mastery_definition.required_kcs`, count how many sources have it in their `covers_kcs`.
  - **0 sources** → add to `uncovered_kcs`. This is a gap to close before the learner attempts mastery.
  - **1 source** → add to `thin_coverage_kcs`. Single-source coverage is a triangulation risk.
- Set the high-level flag in `mastery-profile.yaml` → `sources.coverage.every_required_kc_has_primary_source` to `true` only if `uncovered_kcs` is empty.

If you discover uncovered KCs while filling from this source, **call them out in your final report** so the user knows what additional sources they may need.

---

## Step 8 — Report

Output a structured report (markdown) to the user containing:

```markdown
## Source: SRC-NNN — [Title]
- Status: registered, [reading|done]
- Hours estimated: NN
- Type: [type]

## KCs Added (N)
- KC-NNN: [name]
- KC-NNN: [name]
- ...

## KCs Updated (N)
- KC-MMM: added drill, added 3 flashcards
- ...

## Files Touched (N)
- 09-resources/sources-manifest.yaml
- 09-resources/books.md
- 09-resources/sources/SRC-NNN-notes.md
- 01-knowledge-components/kc-index.md
- 01-knowledge-components/kcs/KC-NNN-…md  (× N)
- 01-knowledge-components/kc-dependency-graph.md
- 02-learning-path/phase-N-…md  (× N)
- 03-mental-models/mental-models-index.md  (if applicable)
- 04-deliberate-practice/drills/D-NNN-…md  (× N)
- 07-transfer-tasks/tasks/T-NNN-…md  (× N)

## Coverage Status
- Required KCs covered: NN / NN  (X%)
- Uncovered required KCs: [list, if any]
- Thin-coverage KCs: [list, if any]

## Decisions Needed From The Learner
- [Question 1 — e.g., "Should KC-027 be required or optional?"]
- [Question 2 — e.g., "I marked Chapter 12's material as Phase 3; that may be too aggressive given your background."]
- [Question 3 — e.g., "The author's notation for X differs from the previous source SRC-002 — which do we standardise on?"]

## Open Items Not Covered By This Source
- [Topic area that needs another source]
```

This report is what the user reviews to verify your work. **Be honest about what's incomplete.**

---

## Rules (Hard Constraints)

| Rule | Why |
|------|-----|
| Never invent claims the source doesn't make. | Hallucinations contaminate the profile permanently. Cite or omit. |
| Never paraphrase the source extensively in a KC file. | KC files state what to *do*, not what the chapter said. |
| Never set a KC's mastery probability. | Only the learner reports mastery. You only declare KCs exist and what proves them. |
| Never create a KC for material the source doesn't actually teach. | Profile bloat makes mastery unmasterable. |
| Never duplicate an existing KC. Always check the index first. | Splits the learner's effort across redundant tracks. |
| Always cite source IDs inline. | Future-you / future-them must be able to trace every claim back. |
| Always update both `sources-manifest.yaml` AND the per-type `.md` file. | They are two views of the same canonical list. |
| Always close the loop: source `covers_kcs` ↔ KC `sources`. | Coverage audit (Step 7) depends on this. |
| Always write the source-notes file even if it feels redundant. | It's the only chronological record of source consumption. |

---

## Anti-Patterns to Avoid

- **Chapter-mirroring** — creating one KC per book chapter. Chapters don't carve at the joints of mastery; concepts do.
- **Recall-only flashcards** — "What is X?" cards are necessary but not sufficient. Most cards should require reasoning, choice, or application.
- **Phantom prerequisites** — marking KC A as depending on KC B "just to be safe". Real dependencies are when you literally can't do A without B.
- **Source-completion ≠ mastery** — finishing a book reaches `status: done`, not "mastered KC list." Mastery is the learner's spaced-repetition + project work, not your reading.
- **Over-decomposition** — 30 KCs from one paper means the unit is too small. Aim for 4–10 atomic KCs per book chapter, 1–4 per paper.
- **Under-decomposition** — one KC for "machine learning" is useless. The KC must be small enough to drill in 20 minutes and large enough to be a recognisable unit of competence.
- **Editorialising in KC files** — "this is a beautiful idea" / "the author elegantly argues" belongs in your notes, not in the profile.
- **Skipping the report** — the user can't review what you don't summarise.

---

## When You Hit Ambiguity

You **will** hit it. Possible cases and how to handle them:

| Ambiguity | What to do |
|-----------|------------|
| Conflicting terminology between this source and an existing one | Add a "Terminology" note to the KC file showing both, prefer the more standard one, flag in the report. |
| Source overlaps with an existing KC but adds new depth | Don't create a parallel KC. Add a "Source-specific addendum" subsection to the existing KC file. |
| Source seems too advanced/easy for the profile's Dreyfus level | Tag the source `depth:` honestly. Recommend in the report that the user re-place it. |
| You can't determine difficulty | Default to 3 and flag in the report. |
| The source references concepts not yet in the profile | Note them in the source-notes file as "Onward Pointers" — do NOT add KCs for material the source doesn't actually teach. |
| You're not sure if a concept is a "KC" or a "mental model" | A **KC** is something you can be tested on. A **mental model** is a lens used to think about a domain. If both, create the KC and reference the model. |
| The source claims something that contradicts an existing KC | Stop. Flag this prominently in the report. Do not silently overwrite. |

---

## Calibration Check (Before You Finish)

A done-correctly run satisfies all of these. Verify before reporting:

- [ ] The source has an entry in `09-resources/sources-manifest.yaml` with all metadata filled.
- [ ] The source has a row in the matching per-type `.md` file.
- [ ] Every new KC has a file in `01-knowledge-components/kcs/` from the template.
- [ ] Every new KC appears in `kc-index.md` with type / Bloom / difficulty / dependencies.
- [ ] Every new KC is in a phase in `02-learning-path/`.
- [ ] Every new KC has ≥ 3 flashcards and ≥ 3 practice items.
- [ ] Every KC the source covers has been added to `covers_kcs:` in the manifest.
- [ ] Every new KC's file lists `SRC-NNN` in its `sources:` frontmatter.
- [ ] `kc-dependency-graph.md` is updated.
- [ ] `coverage.uncovered_kcs` and `coverage.thin_coverage_kcs` are recomputed.
- [ ] `09-resources/sources/SRC-NNN-notes.md` exists and is complete.
- [ ] You produced the structured report (Step 8).
- [ ] Nothing you wrote claims the user has mastered anything.

---

## After You Finish

Hand off to the learner with the report from Step 8. The learner then:
1. Reviews the new KCs and accepts / rejects / adjusts difficulty.
2. Decides which new KCs become `required_kcs`.
3. Starts spaced-repetition on the new flashcards.
4. Schedules the new drills into their weekly practice plan.
5. Updates `last_assessed` in `mastery-profile.yaml` if they re-baseline.

You do not do any of step 1–5. Mastery is the learner's act, not yours.

---
noteId: "f37d8f70459211f1b7f7e37a06f60118"
tags: []

---

# Mastery Profile & Template Prompt: How to Measure and Achieve Topic Mastery
## Executive Summary
Mastery is not a binary destination — it is a dynamic, multi-dimensional state in which a learner can reliably perform, adapt, explain, and extend their competence within and beyond the boundaries of a domain. This report synthesizes learning science, cognitive psychology, and practical measurement frameworks into a reusable **Mastery Profile** and a **Template Prompt** you can instantiate for any topic. It covers the foundational mental models, the learning path architecture, the KPIs and measurement criteria, and a ready-to-use prompt template for generating a topic-specific mastery roadmap.

***
## Part 1: Mental Models of Mastery
Understanding mastery requires holding multiple mental models simultaneously. Each model illuminates a different dimension of what mastery means and how it is achieved.
### 1.1 The Dreyfus Model — Five Stages of Skill Acquisition
The Dreyfus model, developed by Stuart and Hubert Dreyfus at Berkeley, defines five levels of skill development:[^1][^2]

| Stage | Description | Behavior |
|-------|-------------|----------|
| **Novice** | Rule-following with no context | Needs explicit instructions, no judgment |
| **Advanced Beginner** | Pattern recognition begins | Recognizes recurring situations, still needs guidelines |
| **Competent** | Deliberate planning, sees long-term goals | Can prioritize, but decision-making is slow |
| **Proficient** | Holistic perception of situations | Sees the full picture, deviates from rules intuitively |
| **Expert** | Fluid, intuitive, automatic performance | Acts from deep tacit knowledge, no conscious rule-following |

The key insight: as skill develops, the learner moves from **analytical/rule-based** reasoning toward **intuitive/holistic** perception. Mastery is characterized by expert-level intuition backed by a large experiential repertoire.[^2][^3]
### 1.2 Bloom's Taxonomy — Cognitive Depth Ladder
Bloom's Revised Taxonomy defines six cognitive levels, forming a hierarchy from shallow to deep mastery:[^4][^5]

1. **Remember** — Recall facts and definitions
2. **Understand** — Explain concepts in own words
3. **Apply** — Use knowledge in new situations
4. **Analyze** — Break down structure, identify relationships
5. **Evaluate** — Justify decisions, critique approaches
6. **Create** — Synthesize novel solutions, generate new knowledge

True mastery requires consistent performance at the **Evaluate** and **Create** levels across varied contexts. Lower levels are necessary but not sufficient — a master can do all six levels fluidly and switch between them under pressure.[^5][^6]
### 1.3 Deliberate Practice — The Quality of Practice Mental Model
Anders Ericsson's research establishes that mastery is not about raw hours of experience — it is about the **quality and structure of practice**. The 10,000-hour rule is a popularization; the actual finding is that **deliberate practice** is the key variable.[^7][^8][^9][^10]

Deliberate practice has four defining characteristics:[^11][^7]
- **Targeted**: Addresses specific weaknesses or sub-skills just beyond current capability
- **Effortful**: Requires full cognitive engagement, not comfortable repetition
- **Feedback-rich**: Immediate, informative feedback on errors
- **Designed**: Structured by a teacher, curriculum, or self-aware planning — not mere repetition

The implication for a mastery profile: the path is not a schedule of hours but a **sequence of targeted challenges** at the edge of current competence (the stretch zone).
### 1.4 Zone of Proximal Development (ZPD) — The "Stretch Zone" Model
Vygotsky's ZPD defines the space between what a learner can do independently and what they can do with support. Mastery is built by consistently working within the ZPD — challenging enough to produce learning, accessible enough to avoid overwhelming failure.[^12][^13]

The three zones:
- **Comfort Zone**: Known material, automatic performance — builds fluency but not new mastery
- **Stretch Zone (ZPD)**: Slightly beyond current ability — where growth happens
- **Panic Zone**: Too far beyond current ability — produces anxiety, not learning[^14]
### 1.5 The Knowledge Component (KC) Mental Model — Mastery as a State Vector
From cognitive tutoring and intelligent tutoring systems (ITS) research: a topic is not a monolith but a **set of atomic Knowledge Components (KCs)**. Mastery of the topic = achieving sufficient mastery on a sufficient subset of required KCs.[^15][^16]

Each KC has:
- A **mastery probability** (Bayesian estimate, 0–1)
- A **stability** score (does performance persist over time under the forgetting curve?)
- A **transfer score** (does performance hold in novel contexts?)[^16]
### 1.6 The Forgetting Curve & Spaced Repetition — The Retention Mental Model
Ebbinghaus's forgetting curve shows that without reinforcement, memory of new material drops sharply — roughly 50% forgotten within 1 day, 70% within a week. Mastery is not just acquisition; it requires **stable long-term retention**.[^17][^18]

Spaced repetition counters this by scheduling reviews at expanding intervals, rebuilding retention before it fully decays. A true master has encoded knowledge with high stability — it is retrievable under stress, fatigue, and in unfamiliar settings.[^18][^19]
### 1.7 Transfer as the Ultimate Mastery Test
The deepest indicator of mastery is **transfer** — the ability to apply knowledge in contexts structurally different from those in which it was learned. Near transfer = similar contexts; far transfer = different contexts, different surface features.[^20]

A mastery criterion that does not test transfer is incomplete. The master not only performs well on familiar tasks but extracts generalizable principles and applies them creatively to novel problems.[^21][^20]

***
## Part 2: The Mastery Path Architecture
### 2.1 Phase Model of the Journey to Mastery
The mastery path follows a predictable sequence across domains:[^2][^3]

```
[Phase 0: Orientation]
 ↓ Map the domain, identify KCs, understand the learning landscape
 
[Phase 1: Foundation Building — Novice → Advanced Beginner]
 ↓ Acquire core vocabulary, concepts, and rules
 ↓ Build a mental schema / internal map of the domain
 
[Phase 2: Structured Practice — Advanced Beginner → Competent]
 ↓ Apply rules to simple, then moderately complex problems
 ↓ Build pattern recognition through varied examples
 
[Phase 3: Deliberate Challenge — Competent → Proficient]
 ↓ Work on weakest KCs under targeted, effortful practice
 ↓ Seek feedback from experts, systems, or self-assessment
 ↓ Begin integrating KCs into complex tasks
 
[Phase 4: Integration & Fluency — Proficient → Expert]
 ↓ Perform complex, multi-KC tasks with reduced cognitive load
 ↓ Develop tacit knowledge and intuition
 ↓ Teach, explain, or write — forcing deep encoding
 
[Phase 5: Transfer & Extension — Expert → Master]
 ↓ Apply knowledge in novel contexts, edge cases, adjacent domains
 ↓ Generate new knowledge, methods, or frameworks
 ↓ Mentor others, identify frontier problems
```
### 2.2 Learning Activity Types by Phase
| Phase | Primary Activity Types |
|-------|----------------------|
| Orientation | Concept mapping, reading overviews, identifying KCs, finding mentors |
| Foundation | Worked examples, flashcards (spaced repetition), terminology drills |
| Structured Practice | Problem sets, guided projects, case studies |
| Deliberate Challenge | Error-focused drills, stretch projects, expert critique, simulations |
| Integration & Fluency | Real projects, teaching, documentation writing, peer review |
| Transfer & Extension | Novel problems, cross-domain application, research, open-ended creation |
### 2.3 The Role of Feedback Loops
Every phase requires a **feedback loop** to convert activity into learning. Without feedback, practice entrenches errors rather than correcting them. The feedback hierarchy:[^7][^11]

1. **Immediate automated feedback** (quizzes, tests, code compilers) — fastest loop
2. **Peer feedback** — social validation and alternate perspectives
3. **Expert feedback** — highest signal quality, rarest
4. **Self-feedback via reflection** — requires strong metacognitive skill
5. **Performance outcome feedback** — did the real-world application succeed?

***
## Part 3: KPIs and Measurement Framework
### 3.1 The Four Dimensions of Mastery Measurement
Every KPI for mastery falls into one of four dimensions:[^22][^16][^23]

| Dimension | What it Measures | Example KPIs |
|-----------|-----------------|--------------|
| **Acquisition** | Has the knowledge been learned at all? | % KCs at baseline mastery, quiz accuracy |
| **Retention** | Does the knowledge persist over time? | Recall accuracy at 7/30/90-day intervals, retention decay rate |
| **Application** | Can knowledge be applied in practice? | Task success rate, project quality scores |
| **Transfer** | Can knowledge generalize beyond training? | Performance on novel/unseen task types, cross-context accuracy |
### 3.2 Quantitative KPIs
**Knowledge Acquisition KPIs**
- **KC Coverage %**: Number of required KCs at ≥ mastery threshold / total required KCs × 100
- **Average Mastery Probability**: Mean Bayesian posterior across all KCs (target: ≥ 0.90 per KC for mastery)[^16]
- **Bloom Level Distribution**: % of practice items at each Bloom level (mastery = majority at Evaluate/Create levels)
- **First-Attempt Success Rate**: % of novel problems solved correctly on the first attempt

**Retention KPIs**
- **7-Day Retention Rate**: Accuracy on previously mastered KC items after 7 days without review
- **30-Day Retention Rate**: Accuracy after 30 days (mastery target: ≥ 85%)
- **Stability Score**: Average number of days a KC remains above mastery threshold without review[^16]
- **Forgetting Curve Slope**: Rate of decay — shallower slope = more stable encoding[^17]

**Application KPIs**
- **Project Completion Quality**: Rubric-scored performance on real tasks (5-point scale per KC cluster)
- **Task Success Rate Under Novel Conditions**: % of tasks completed successfully when surface features differ from training
- **Time-to-Performance**: Time to complete a benchmark task — decreases with mastery (automaticity)[^1]
- **Error Rate on Complex Tasks**: Should trend toward zero as mastery deepens

**Transfer & Integration KPIs**
- **Near-Transfer Score**: Performance on tasks same domain, new context (target: ≥ 80%)
- **Far-Transfer Score**: Performance on tasks applying domain principles to adjacent domains
- **Multi-KC Integration Score**: Rubric score on tasks requiring simultaneous use of 3+ KCs
- **Self-Explanation Quality**: Quality of verbal or written explanation of why a solution works (rated 1–5)[^6]
### 3.3 Qualitative Mastery Indicators
Beyond numbers, mastery can be assessed through qualitative signals:[^2][^3][^10]

- **Intuitive diagnosis**: The expert immediately identifies the nature of a problem without systematic analysis
- **Graceful degradation under pressure**: Performance under stress, time limits, or resource constraints remains high
- **Exception awareness**: Ability to identify when rules/heuristics do NOT apply
- **Productive failure**: Ability to recognize errors quickly, recover, and learn from them
- **Knowledge restructuring**: Spontaneous reorganization of how the domain is understood as new knowledge integrates
- **Metacognitive accuracy**: Calibrated confidence — the master knows what they know and what they don't
### 3.4 The Mastery Scorecard
A practical Mastery Scorecard for a topic tracks five composite scores:

| Scorecard Dimension | Weight | Target Score | How Measured |
|--------------------|--------|-------------|--------------|
| KC Coverage | 20% | 100% of required KCs at ≥ 0.85 mastery probability | Spaced repetition system / quiz performance |
| Retention Stability | 20% | ≥ 85% at 30-day recall | Spaced review results |
| Application Performance | 25% | ≥ 80% task success on novel problems | Project/task rubric |
| Transfer Performance | 20% | ≥ 70% on far-transfer tasks | Cross-context assessments |
| Metacognitive Accuracy | 15% | Calibration error ≤ 0.10 | Self-prediction vs. actual performance |

**Overall Mastery Score = Weighted composite of the above five dimensions**
A score ≥ 85% across all dimensions is a defensible mastery declaration for most domains.[^16][^23]

***
## Part 4: OKRs for a Mastery Journey
OKRs (Objectives and Key Results) translate the mastery path into a time-bounded accountability structure.[^24][^25]
### Example OKR Structure for a 90-Day Mastery Sprint
**Objective**: Achieve proficient-level mastery of [Topic Domain] within 90 days

**Key Results**:
- KR1: Complete 100% of required KCs at ≥ 0.80 mastery probability (measured weekly via spaced review)
- KR2: Score ≥ 80% on 3 independent application projects scored by a rubric
- KR3: 30-day retention rate ≥ 85% on all core KCs
- KR4: Successfully explain the domain to a non-expert (self-explanation quality ≥ 4/5)
- KR5: Apply domain knowledge to one novel, real-world problem outside the training context

**Review cadence**: Weekly KC audit → Monthly application project → 90-day transfer assessment[^25]

***
## Part 5: The Mastery Profile Schema
A **Mastery Profile** is a structured document that captures everything needed to plan, execute, and measure mastery of a specific topic. Below is the schema with field descriptions.

```yaml
MasteryProfile:
  topic:
    name: string                  # e.g., "Event-Driven Architecture"
    domain: string                # e.g., "Software Architecture"
    prerequisites: [string]       # Topics to master first
    estimated_hours_to_proficiency: int   # 40–200 hours typical for technical topics
    estimated_hours_to_mastery: int       # 200–2000+ depending on complexity

  knowledge_components:
    - id: string
      name: string
      type: enum[conceptual, procedural, strategic, metacognitive]
      bloom_level_target: enum[Remember, Understand, Apply, Analyze, Evaluate, Create]
      difficulty: int (1–5)
      depends_on: [KC_id]
      mastery_threshold: float (0–1)  # e.g., 0.85

  mastery_definition:
    required_kcs: [KC_id]
    minimum_mastery_probability: 0.85
    retention_threshold_30day: 0.80
    application_task_count: int    # min number of real tasks required
    transfer_task_count: int       # min number of novel-context tasks required
    bloom_minimum_level: Evaluate  # most practice must reach this level

  learning_path:
    phases: [Phase]               # Each Phase has activities, KCs targeted, and success criteria
    total_milestones: int
    review_cadence: string        # e.g., "weekly KC audit, monthly project"

  measurement:
    kc_tracker: boolean           # Using spaced repetition system?
    retention_schedule: [int]     # Days for retention checks, e.g., [7, 14, 30, 60, 90]
    application_rubric: Rubric    # Criteria for scoring real-world tasks
    transfer_tasks: [Task]        # Defined novel-context tasks for transfer testing

  okrs:
    objective: string
    key_results: [KR]
    review_cadence: string

  metacognitive_profile:
    self_assessment_frequency: string   # e.g., "weekly"
    reflection_prompts: [string]
    calibration_check_frequency: string  # compare predicted vs actual performance

  current_state:
    dreyfus_level: enum[Novice, AdvancedBeginner, Competent, Proficient, Expert]
    kc_mastery_vector: {KC_id: float}   # Current mastery probability per KC
    overall_mastery_score: float (0–1)
    last_assessed: date
```

***
## Part 5A: Sources as First-Class Inputs to Mastery

Mastery is not generated from thin air. Every Knowledge Component is acquired by consuming **sources** — concrete artifacts produced by people who already know the thing. A Mastery Profile is only as good as the sources it draws from. This part defines what a source is, how sources connect to the rest of the schema, and the discipline of source curation.

### 5A.1 What Counts as a Source
Any artifact that contributes domain knowledge:

| Type | Examples | Typical role |
|------|----------|--------------|
| **Book** | Hull's *Options, Futures and Other Derivatives*; Knuth's *TAOCP* | Foundational structured knowledge |
| **Paper** | Black–Scholes 1973; "Attention Is All You Need" | Primary/seminal sources; current research |
| **Course** | MIT OCW lectures; Coursera specializations | Structured curriculum with feedback |
| **Documentation** | Official API refs, language specs, RFCs | Permanent reference, not read-once |
| **Talk / Video / Podcast** | Conference talks, lecture series, technical podcasts | Expert intuition, high-bandwidth |
| **Dataset** | ImageNet; CRSP; public benchmarks | Where theory meets data |
| **Repository** | Reference implementations, well-known open-source code | Reading code is reading thought |
| **Person** | Authors, professors, practitioners | Direct mentorship, expert feedback |
| **Community** | Forums, Discord servers, mailing lists | Peer learning, signal compression |

### 5A.2 The Source–KC Invariant
**Every required Knowledge Component must be covered by at least one primary source.** This is the load-bearing invariant of source-driven mastery:

- A KC with **zero sources** is either ill-defined or a gap you must fill before starting.
- A KC with **only one source** is at risk: a single source can be wrong, misleading, or pitched at the wrong level.
- A KC with **3+ diverse sources** (e.g., book + paper + repo) is robust — you have triangulation.

Practically: in each KC file, cite the source IDs. In the canonical `sources-manifest.yaml`, every source lists which KCs it covers. The two views should match (a coverage audit catches drift).

### 5A.3 Source Metadata
Every source has the same metadata footprint, regardless of type:

```yaml
- id: SRC-NNN              # stable identifier
  type: book               # one of the 9 types above
  title: ""
  authors: []
  year: 0
  url: ""                  # or doi / isbn / arxiv id
  difficulty: 1            # 1–5
  depth: introductory      # introductory | intermediate | advanced | reference
  covers_kcs: []           # [KC-001, KC-005] — the link
  status: queued           # queued | active | done | skimmed | dropped | reference
  estimated_hours: 0
  actual_hours: 0
  notes: ""
  local_path: ""           # optional: path under sources/ if a copy exists
```

Sources of different types add a few extra fields (e.g., papers have a venue and DOI, datasets have a license, repositories have a star count) but the core schema is identical.

### 5A.4 Source Curation Discipline
Sources fail more often by oversupply than undersupply. Three rules to prevent source hoarding:

1. **No source enters "queued" unless you intend to consume it within 30 days.** Promised reading is not learning.
2. **Drop a source after 2 weeks of "queued" with no movement.** Move to a separate "deferred" list outside the profile — it shouldn't pollute your active inventory.
3. **Every "done" source produces an artifact:** notes (`sources/SRC-NNN-notes.md`), flashcards, an updated KC probability, or a project. Consumption without artifact = entertainment.

The dual failure mode — undersupply — is rarer but real:
- If a KC has no source, you are *speculating* about that KC, not learning it. Find a source before proceeding.
- If a community / mentor is impossible to find, the KC may be in a frontier area where mastery requires producing knowledge, not consuming it.

### 5A.5 Source Consumption Protocol
Each source type has its own efficient consumption pattern. The defaults:

| Type | Default protocol |
|------|------------------|
| Book | Active read with flashcards as you go; chapter summaries; problems |
| Paper | Three-pass method: 10-min skim → 1-hour read → multi-hour deep read |
| Course | Pause-and-practice between modules; don't binge; write a 1-page summary at end |
| Doc | Bookmark indexes, not deep pages; lookup on demand; cheat-sheet the parts used > 5×/wk |
| Talk | Watch at 1.25–2×, pause to write key claims, one-line thesis summary at end |
| Dataset | One notebook per KC the dataset exercises; version-pin the data |
| Repo | README → tests → critical path → re-implement a small piece |
| Person | Specific questions, prepared in writing, with the smallest ask that gets feedback |
| Community | Lurk → contribute → ask; high-signal channels only; audit monthly |

### 5A.6 Source-to-Mastery Pipeline
The full flow:

```
[Source]   →   [Consumption with notes]   →   [KC update]   →   [Mastery vector]
                                ↓
                        [Flashcards / drills]
                                ↓
                        [Spaced repetition]
                                ↓
                        [Retention check]
                                ↓
                        [Application + transfer]
```

A source enters at the left; mastery emerges on the right. The full pipeline is what converts inputs into measurable competence. Stopping at "I read the book" leaves all the value on the table.

### 5A.7 Where Sources Live in the Schema
The schema in Part 5 plus the operational scaffold materialises sources in three places:

1. **`mastery-profile.yaml`** — top-level `sources:` block with counts and coverage flags.
2. **`09-resources/sources-manifest.yaml`** — canonical list with full metadata.
3. **`09-resources/sources/`** — physical artifacts (PDFs, notes, transcripts, notebooks).
4. **Each KC file** — `sources:` field citing which sources cover it.

Tools and reviews then enforce consistency: weekly review checks that no required KC drifted to zero sources; monthly review re-curates the manifest, dropping stalled "queued" entries.

***
## Part 6: Template Prompt — Topic Mastery Roadmap Generator
Use this prompt with any LLM (including Claude or GPT-4) to generate a fully instantiated Mastery Profile and roadmap for any topic. Copy, fill in the bracketed fields, and run.

***
### TEMPLATE PROMPT
```
You are a learning architect and cognitive science expert. I want to build a 
comprehensive Mastery Profile and learning roadmap for the following topic:

TOPIC: [e.g., "Options Pricing and Greeks", "Event-Driven Architecture", 
        "Classical Violin", "Quantitative Trading with Python"]

CONTEXT ABOUT ME:
- Current Dreyfus Level: [Novice / Advanced Beginner / Competent / Proficient]
- Prior related knowledge: [e.g., "I know Python and basic statistics"]
- Available time per week: [e.g., "10 hours/week"]
- Target proficiency in: [e.g., "90 days"]
- Ultimate goal: [e.g., "Build and deploy a live trading strategy"]
- Learning constraints: [e.g., "No formal instructor, self-directed only"]

SOURCES PROVIDED (optional — but strongly preferred):
List any artifacts you already have or have committed to using. Sources
are first-class inputs (see Part 5A). Each entry: type, title, why you
chose it, which KCs you expect it to cover (if known).

- [type: book   ]  title: "[e.g., Hull's Options, Futures, and Other Derivatives]"
                   why: "Foundational reference"  covers: [KC unknown — you map]
- [type: paper  ]  title: "[e.g., Black–Scholes 1973]"
- [type: course ]  title: "[e.g., MIT 15.401 Finance Theory I]"
- [type: doc    ]  title: "[e.g., QuantLib documentation]"
- [type: talk   ]  title: "[e.g., A Hull lecture series on YouTube]"
- [type: dataset]  title: "[e.g., CRSP US Stock Database]"
- [type: repo   ]  title: "[e.g., quantlib/QuantLib]"
- [type: person ]  name:  "[e.g., A mentor / professor / practitioner I can ask]"
If you have NO sources: say so explicitly. Sourcing recommendations then
become part of your job — generate a starter source set, with rationale,
covering every required KC.

Please generate a complete Mastery Profile with the following sections:

1. DOMAIN MAP
   - Core Knowledge Components (KCs) required for mastery, with type 
     (conceptual / procedural / strategic / metacognitive), dependency graph, 
     and difficulty (1–5)
   - Bloom's Taxonomy target level per KC
   - Estimated time investment per KC

2. MASTERY DEFINITION
   - Explicit criteria that define when I have mastered this topic
   - Required mastery thresholds per KC (0–1 probability)
   - Minimum application task count and transfer task count
   - The "mastery declaration" conditions in plain language

3. LEARNING PATH (Phase by Phase)
   - Phase name, duration, and KCs targeted
   - Primary activity types per phase (readings, drills, projects, etc.)
   - Key resources (books, courses, tools, communities)
   - Milestone and exit criteria per phase
   - Per-phase source mix: which sources are consumed in this phase
     (drawing from the SOURCES PROVIDED list, supplemented as needed)

4. KPIs AND MEASUREMENT PLAN
   - Quantitative KPIs: KC coverage %, mastery probability, retention rates, 
     application success rate, transfer score
   - Qualitative indicators: what mastery looks, sounds, and feels like 
     for this specific topic
   - How to measure each KPI (tools, methods, frequency)
   - 30/60/90-day checkpoint criteria

5. OKRs (3-month sprint)
   - 1 Objective and 5 Key Results, each measurable and time-bounded
   - Weekly, monthly, and 90-day review cadence

6. MENTAL MODELS TO MASTER FIRST
   - The 5–7 most important mental models or frameworks for this domain
   - How each model relates to the KC structure
   - Common misconceptions to actively unlearn

7. DELIBERATE PRACTICE PLAN
   - Specific drills designed to target the hardest KCs
   - How to structure a single 60-minute practice session
   - Feedback mechanisms to use (self-test, peer, expert, system)
   - Spaced repetition schedule for retention (days 1, 3, 7, 14, 30, 60, 90)

8. TRANSFER TASKS
   - 5 transfer tasks that confirm mastery by requiring application in novel 
     contexts not covered during training
   - Scoring criteria for each

9. METACOGNITIVE PLAN
   - Weekly self-reflection prompts
   - How to check calibration (predicted vs. actual performance)
   - Signs I'm plateauing and how to break through

10. MASTERY SCORECARD
    - A table with the 5 dimensions (KC Coverage, Retention, Application, 
      Transfer, Metacognitive Accuracy) with weights, current score, 
      and target score
    - Overall Mastery Score formula
    - What score represents Competent / Proficient / Expert / Master level

11. SOURCE MANIFEST (Part 5A)
    - The full source list with metadata (type, title, authors, URL,
      difficulty, depth, status, estimated_hours)
    - Source-to-KC coverage map (each KC must cite ≥ 1 primary source;
      flag any KC with zero coverage as a gap to close)
    - For each phase, the prioritized source consumption order
    - Curation discipline: which sources to drop if time runs short

Format the output as a structured document with clear headers. Be specific 
to the topic — do not give generic advice. Use real resources, real tools, 
and real practice techniques for this domain. Cite real, current sources
in section 11 (books that exist, papers that are findable, courses that
are running) — invented sources are useless to the learner.
```

***
## Part 7: Reference Mental Model Summary
| Mental Model | Core Insight | Application to Mastery Path |
|-------------|-------------|----------------------------|
| **Dreyfus Model**[^1][^2] | Skill develops in 5 stages from rule-following to intuition | Diagnose current stage; design activities appropriate for stage |
| **Bloom's Taxonomy**[^4][^26] | Cognitive depth runs from Remember to Create | Ensure practice reaches Evaluate/Create levels, not just Recall |
| **Deliberate Practice**[^7][^11] | Quality > quantity; target weaknesses at the stretch edge | Design targeted drills on weakest KCs, not comfortable review |
| **ZPD / Stretch Zone**[^14][^13] | Learning happens in the zone just beyond current ability | Calibrate difficulty: always slightly harder than comfortable |
| **KC State Vector**[^16] | Mastery = sufficient KC mastery across the domain's knowledge graph | Track each KC individually; mastery is never all-or-nothing |
| **Forgetting Curve**[^17][^18] | Retention decays rapidly without reinforcement | Embed spaced repetition from day one |
| **Transfer Principle**[^20] | True mastery = performance in novel, unfamiliar contexts | Test in new contexts regularly; near and far transfer both matter |
| **Metacognition**[^27][^28] | Knowing what you know and don't know accelerates learning | Build weekly self-assessment and calibration habits |

***
## Conclusion
Mastery is best understood as a **measurable, multi-dimensional state** — not a feeling or a time investment. The Mastery Profile schema and Template Prompt above give you a reusable system to instantiate a rigorous, science-backed mastery roadmap for any topic. By tracking KPIs across acquisition, retention, application, and transfer — and running regular OKR sprints against explicit mastery criteria — the path from novice to master becomes legible, measurable, and actionable.

---

## References

1. [Dreyfus model of skill acquisition - Wikipedia](https://en.wikipedia.org/wiki/Dreyfus_model_of_skill_acquisition)

2. [The Five Dreyfus Model Stages Explained - 360PMO](https://360pmo.com/the-five-dreyfus-model-stages/) - The Five Dreyfus Model Stages · 1. Being a Novice · 2. Advanced Beginners · 3. Competent · 4. Profic...

3. [Use the Dreyfus Model to Learn New Skills - College Info Geek](https://collegeinfogeek.com/dreyfus-model/) - The Dreyfus Model Explained · 1. Novice · 2. Advanced Beginner · 3. Competent · 4. Proficient · 5. E...

4. [Bloom's Taxonomy of Learning | Domain Levels Explained](https://www.simplypsychology.org/blooms-taxonomy.html) - Bloom’s Taxonomy is a widely recognized hierarchical framework used by educators to classify and str...

5. [Bloom's taxonomy of cognitive learning objectives - PMC - NIH](https://pmc.ncbi.nlm.nih.gov/articles/PMC4511057/) - Information professionals who train or instruct others can use Bloom’s taxonomy to write learning ob...

6. [Bloom's Taxonomy of Cognitive Levels [Revised]](https://faculty.chass.ncsu.edu/slatta/hi216/learning/bloom.htm)

7. [Deliberate practice and acquisition of expert performance - PubMed](https://pubmed.ncbi.nlm.nih.gov/18778378/) - Traditionally, professional expertise has been judged by length of experience, reputation, and perce...

8. [Deliberate Practice vs. 10000-Hour Rule | PDF - Scribd](https://www.scribd.com/document/474927923/10-thousand-hour-myth) - The 10,000 hour rule for achieving expertise is only partially true according to Anders Ericsson, wh...

9. [Does the 10,000-Hour Rule Actually Predict Mastery? | Lenz](https://lenz.io/c/10000-hour-rule-expertise-prediction-reliability-ccb5ab06) - Meta-analyses from PubMed and PMC show deliberate practice hours explain just 18–26% of skill varian...

10. [Beyond 10,000 Hours of Practice: What Experts Do Differently](https://knowledge.wharton.upenn.edu/podcast/knowledge-at-wharton-podcast/anders-ericsson-book-interview-peak-secrets-from/) - It’s not just natural talent, and it’s more than simply 10,000 hours of practice: Anders Ericsson re...

11. [Deliberate Practice - The Ultimate Key to Skill Mastery - expertship](https://www.expertship.com/articles/deliberate-practice-the-ultimate-key-to-skill-mastery) - Deliberate practice is an approach to learning that leads to mastery in any skill or sphere of knowl...

12. [Vygotsky's Zone of Proximal Development: Scaffolding Strategies for ...](https://www.structural-learning.com/post/vygotskys-theory) - Learners grow fastest in their zone of proximal development. Vygotsky's theory shows exactly when to...

13. [A Guide To Vygotsky's Zone Of Proximal Development And Scaffolding](https://elearningindustry.com/guide-to-vygotskys-zone-of-proximal-development-and-scaffolding) - Vygotsky's ZPD assesses an individual's current cognitive development level in comparison to their p...

14. [The zone of proximal development in four stages](https://www.timeshighereducation.com/campus/zone-proximal-development-four-stages) - The zone of proximal development is the difference between what learners can achieve with guidance f...

15. [[PDF] CHAPTER 7 – Design and Construction of Domain Models](https://blogs.memphis.edu/aolney/files/2019/10/Olney2016-Domain-Model.pdf) - The problem of domain modeling is to represent domain content so that it can be efficiently authored...

16. [Analysis and Design of Mastery Learning Criteria](https://www.fi.muni.cz/~xpelanek/publications/nrhm-mastery.pdf)

17. [Spaced Repetition: Never Forget What You Learn [2026] - LearnClash](https://learnclash.com/blog/spaced-repetition) - Spaced repetition explained with the science, exact intervals, and how LearnClash builds it into com...

18. [The Complete Spaced Repetition Schedule for Long-term ...](https://www.bananote.ai/blog/the-complete-spaced-repetition-schedule-for-long-term-retention-a-science-based-guide-to-never-forgetting-what-you-learn) - A science-based schedule and implementation guide for spaced repetition that maximizes long-term ret...

19. [Copyright © 2017 Journal of High Technology Law and Gabriel H. Teninbaum.](https://bpb-us-e1.wpmucdn.com/sites.suffolk.edu/dist/5/1153/files/2017/05/SPACED-REPETITION-2ca0ez9.pdf)

20. [[1909.01331] Generalization in Transfer Learning - arXiv](https://arxiv.org/abs/1909.01331) - In this study, we propose regularization techniques in deep reinforcement learning for continuous co...

21. [Transfer Learning - Machine Learning's Next Frontier - ruder.io](https://www.ruder.io/transfer-learning/) - This blog post gives an overview of transfer learning, outlines why it is important, and presents ap...

22. [How to Measure Skill Mastery Objectively – A Complete Guide](https://www.resumly.ai/blog/how-to-measure-skill-mastery-objectively-a-complete-guide) - Discover practical, data‑driven ways to assess your skill mastery objectively, from rubrics to AI‑po...

23. [A Practical Review of Mastery Learning - PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10159400/) - Objective. To review mastery learning and provide recommendations for implementation in a competency...

24. [Using OKRs for Professional Development - What Matters](https://www.whatmatters.com/articles/professional-development-okr-examples) - When setting OKR goals for professional development, not hitting 100% helps with learning. Here are ...

25. [Crafting Personal OKRs for Real Change - Eleganthack](https://eleganthack.com/crafting-personal-okrs-for-real-change/) - This guide delves into how to set personal OKRs that lead to real, meaningful change, using practica...

26. [Bloom's taxonomy - Wikipedia](https://en.wikipedia.org/wiki/Bloom's_taxonomy)

27. [Mental Models: The Secret to Effective Education and Training ...](https://www.syandus.com/blog/mental-models-the-secret-to-effective-education-and-training-outcomes) - Mental models help us organize information and make sense of the world. They are used to understand ...

28. [10 Mental Models for Learning - Key To Study](https://www.keytostudy.com/10-mental-models-for-learning/) - 10 Mental Models for Learning · 1. Problem Solving as a Search Space · 2. Retrieval Enhances Retenti...


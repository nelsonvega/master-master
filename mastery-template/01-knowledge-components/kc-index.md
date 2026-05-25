# Knowledge Component Index — [Topic Name]

The atomic units of mastery. Each KC has its own file in `kcs/`. Mastery of the topic = sufficient mastery probability across this required set.

## How to Add a KC
1. Copy `kcs/KC-000-template.md` to `kcs/KC-NNN-short-name.md`.
2. Fill in the metadata block.
3. Add a row below.
4. Add it to the dependency graph in `kc-dependency-graph.md`.
5. Reference it from the relevant phase in `02-learning-path/`.

## KC Roster
| ID | Name | Type | Bloom Target | Difficulty | Depends On | Mastery Threshold | Status |
|----|------|------|--------------|-----------|------------|-------------------|--------|
| KC-001 | [Name] | conceptual | Apply | 2 | — | 0.85 | not started |
| KC-002 | [Name] | procedural | Apply | 3 | KC-001 | 0.85 | not started |
| KC-003 | [Name] | strategic | Evaluate | 4 | KC-001, KC-002 | 0.85 | not started |

### Type Definitions
- **conceptual** — "knowing that": facts, principles, mental models
- **procedural** — "knowing how": skills, methods, techniques
- **strategic** — "knowing when": choosing the right tool/approach for context
- **metacognitive** — "knowing about knowing": self-monitoring, calibration

### Status Values
`not started` → `in progress` → `at threshold` → `stable (30d)` → `mastered`

# KC Dependency Graph — [Topic Name]

A topological view of how Knowledge Components depend on each other. Use this to pick the next KC to practice (always pick one whose prerequisites are at mastery).

## Mermaid Graph
```mermaid
graph TD
    KC-001[KC-001: Foundational Concept]
    KC-002[KC-002: First Procedure]
    KC-003[KC-003: Pattern Recognition]
    KC-004[KC-004: Integrated Skill]

    KC-001 --> KC-002
    KC-001 --> KC-003
    KC-002 --> KC-004
    KC-003 --> KC-004
```

## Topological Layers
- **Layer 0 (no prerequisites):** KC-001
- **Layer 1:** KC-002, KC-003
- **Layer 2:** KC-004
- **Layer N:** …

## Critical Path
The minimum sequence to reach mastery of the keystone KC(s):
`KC-001 → KC-002 → KC-004`

## Frontier (what to learn next)
Update weekly. Frontier = KCs whose prerequisites are all at mastery but which are not yet mastered themselves.
- [ ] [KC-XXX]

# KPIs — [Topic Name]

The full quantitative measurement plan, per the four dimensions of mastery measurement.

## The Four Dimensions
| Dimension | Question Answered | Section |
|-----------|------------------|---------|
| Acquisition | Has the knowledge been learned at all? | §1 |
| Retention | Does it persist over time? | §2 |
| Application | Can it be applied in practice? | §3 |
| Transfer | Does it generalize to novel contexts? | §4 |

## §1 Acquisition KPIs
| KPI | Formula | Target | Current |
|-----|---------|--------|---------|
| KC Coverage % | (KCs at ≥ threshold) / (required KCs) × 100 | 100% | _% |
| Avg KC Mastery Probability | mean over required KCs | ≥ 0.85 | _ |
| Bloom Level Distribution | % of practice items per Bloom level | ≥ 50% at Evaluate/Create | _ |
| First-Attempt Success Rate | correct / attempted, novel problems | ≥ 75% | _% |

## §2 Retention KPIs
| KPI | Formula | Target | Current |
|-----|---------|--------|---------|
| 7-Day Retention Rate | correct after 7d no review | ≥ 90% | _% |
| 30-Day Retention Rate | correct after 30d | ≥ 85% | _% |
| Stability Score (days) | mean days a KC stays above threshold w/o review | ≥ 30 | _ |
| Forgetting Curve Slope | retention loss rate | shallow (low) | _ |

## §3 Application KPIs
| KPI | Formula | Target | Current |
|-----|---------|--------|---------|
| Project Completion Quality | rubric mean (0–5) over projects | ≥ 4.0 | _ |
| Task Success Under Novel Conditions | success / attempts | ≥ 80% | _% |
| Time-to-Performance | minutes for benchmark task | ↓ 50% vs Phase 2 | _ |
| Error Rate on Complex Tasks | errors / task-step | trending → 0 | _ |

## §4 Transfer & Integration KPIs
| KPI | Formula | Target | Current |
|-----|---------|--------|---------|
| Near-Transfer Score | success on same-domain new-context tasks | ≥ 80% | _% |
| Far-Transfer Score | success on adjacent-domain tasks | ≥ 70% | _% |
| Multi-KC Integration Score | rubric on 3+ KC tasks | ≥ 4.0/5 | _ |
| Self-Explanation Quality | rater score (0–5) | ≥ 4.0 | _ |

## Measurement Cadence
| Frequency | What's Measured | How |
|-----------|----------------|------|
| Daily | SRS review accuracy → KC probability updates | Anki / RemNote stats |
| Weekly | KC Coverage %, Avg Mastery Probability | `10-current-state/kc-mastery-vector.md` |
| Bi-weekly | Retention rates (7d, 14d) | SRS review history |
| Monthly | Application rubric score, full scorecard | `05-measurement/mastery-scorecard.md` |
| Quarterly | Far-transfer test, Bloom distribution audit | `07-transfer-tasks/` |

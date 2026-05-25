# Retention Tracking — [Topic Name]

Per-KC retention performance over time. Powered by the spaced-repetition tool (most of these numbers are exported, not hand-entered).

## Retention Snapshot
| KC | 1d | 3d | 7d | 14d | 30d | 60d | 90d | Stability (days) |
|----|----|----|----|----|----|----|----|--------|
| KC-001 | _ | _ | _ | _ | _ | _ | _ | _ |
| KC-002 | _ | _ | _ | _ | _ | _ | _ | _ |

Each cell = % correct at that retention interval. "Stability" = mean days the KC stays above its mastery threshold without review.

## Health Bands
| Band | 30-day Retention | Action |
|------|------------------|--------|
| Green | ≥ 90% | Stretch the interval (60 → 90 → 180 days) |
| Yellow | 80–90% | Hold interval, add 1 extra review/week |
| Red | < 80% | Shorten interval, redesign cards, root-cause via error log |

## Forgetting Curve — Personal Fit
After 30+ days of data, fit retention(t) = e^(-t / S). Track S per KC. A rising S over time = mastery deepening.

## Decay Audit Cadence
- **Weekly:** scan red KCs, schedule corrective drills
- **Monthly:** recompute stability, update `kc-mastery-vector.md`
- **Quarterly:** mature-card audit — are any "mastered" KCs decaying silently?

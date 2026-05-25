# Calibration Log — [Topic Name]

> Do I know what I know? Calibration = how close predicted performance is to actual performance. A master is calibrated. A confident-but-wrong learner is dangerous.

## How to Use
Before any quiz, drill, project, or transfer task: **predict your score**. After scoring, record both. The delta is your calibration error.

## Entries
| Date | Assessment | Predicted Score | Actual Score | Error (|Δ|) | Direction | Notes |
|------|-----------|-----------------|--------------|-------------|-----------|-------|
| YYYY-MM-DD | [Q1 quiz] | 0.80 | 0.65 | 0.15 | over-confident | |
| YYYY-MM-DD | [T-001 transfer] | 0.50 | 0.70 | 0.20 | under-confident | |

## Rolling Calibration Error
| Window | N samples | Mean |Error| | Direction Bias |
|--------|-----------|-----------------|----------------|
| Last 7 days | _ | _ | over / under / balanced |
| Last 30 days | _ | _ | |
| All time | _ | _ | |

**Target:** Mean error ≤ 0.10 across all time.

## Direction Bias Interpretation
- **Over-confidence (predicted > actual):** You think you know more than you do. Highest risk — slow down, drill more.
- **Under-confidence (actual > predicted):** You undersell yourself. Lower urgency, but wastes time on unnecessary practice.
- **Balanced:** Calibrated. Trust your judgments more.

## Calibration-Improvement Practice
- Predict every SRS card's outcome before flipping
- Predict every quiz score before taking
- Track mean error per KC (some KCs you're calibrated on, others not)
- Discuss your predictions with a mentor — surfaces blind spots

## Red Flags
- Calibration error rising over time → over-fitting to easy material
- Persistent over-confidence on one KC → that KC isn't actually mastered, regardless of probability
- Persistent under-confidence on transfer tasks → you may be ready earlier than you think

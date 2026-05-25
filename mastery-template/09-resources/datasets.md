---
noteId: "805389f0585c11f1afcc8fb24c7595a4"
tags: []

---

# Datasets — [Topic Name]

> Real data is where theory meets practice. Datasets are where you confirm
> that what you learned actually behaves like the book said it does.

## Dataset Roster
| # | Name | Provider | Size | License | Used For (KCs) | Status |
|---|------|----------|------|---------|----------------|--------|
| 1 | | | | | | not used |
| 2 | | | | | | |

## Selection Criteria
A dataset earns a slot if it:
- Maps cleanly to ≥ 1 KC (e.g., training data for KC-007, validation for KC-012)
- Is sized for your hardware (no point queuing a 5TB dataset you can't load)
- Has a known answer or benchmark you can compare against
- Is licensed for the use you want (read the license, not just the headline)

## Practice Notebooks
For each dataset, maintain a notebook in `sources/notebooks/`:
- One per KC the dataset exercises
- Each notebook should produce a tangible artifact (chart, model, score) that
  documents what the dataset taught you
- Linked from the relevant KC file in `01-knowledge-components/kcs/`

## Synthetic Datasets
If real data is unavailable or restricted, generate synthetic data with
known properties. Document the generator code under `sources/synthetic-data/`.

| Generator | Property It Demonstrates | KCs Exercised |
|-----------|--------------------------|---------------|
| | | |

## Anti-Patterns
- Hoarding datasets you'll never analyze (storage isn't learning)
- Using one dataset for everything (you fit to its quirks, not the principles)
- Not version-pinning the dataset (results drift silently as data updates)

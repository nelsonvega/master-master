---
noteId: "9383cd00585c11f1afcc8fb24c7595a4"
tags: []

---

# sources/ — Raw Source Materials

> A landing zone for files that physically embody the sources listed in
> `../sources-manifest.yaml`: PDFs, downloaded papers, lecture transcripts,
> hand-written notes, extracted code, screenshots, dataset samples.

## Naming Convention
Use the source ID from `sources-manifest.yaml` as the filename prefix:

```
sources/
├── SRC-001-hull-options-futures-derivatives.pdf
├── SRC-002-black-scholes-1973.pdf
├── SRC-005-meb-faber-talk-2024-transcript.md
├── notebooks/
│   ├── SRC-006-yfinance-eda.ipynb
│   └── SRC-007-quantlib-pricing-comparison.ipynb
└── synthetic-data/
    └── geometric-brownian-motion.py
```

## What Belongs Here
- ✅ PDFs of papers / book chapters (where legally permitted)
- ✅ Transcripts of talks/podcasts
- ✅ Notes you wrote while consuming a source (one file per source)
- ✅ Cheat sheets you extracted from references
- ✅ Practice notebooks tied to a specific dataset/repo source
- ✅ Synthetic data generators

## What Does NOT Belong Here
- ❌ Anything that violates copyright or your license terms
- ❌ Large datasets (link to them in `datasets.md` instead — keep this folder small)
- ❌ Notes that should live with a KC (those go in `01-knowledge-components/kcs/`)
- ❌ Things you might consume but haven't ("queued") — they go in the manifest

## Note-Taking Template
For each source consumed, create `sources/SRC-NNN-notes.md`:

```markdown
# Notes — SRC-NNN — [Source Title]

## Three-Sentence Summary
[The whole source compressed to 3 sentences. If you can't do this, re-read.]

## KCs Updated
- KC-XXX: probability moved from 0.X to 0.Y
- KC-YYY: new sub-skill identified, added to KC file

## Five Key Ideas
1. ...
2. ...
3. ...
4. ...
5. ...

## Flashcards Generated
- [ ] Card: "[Question]" → "[Answer]"
- [ ] Card: ...

## Onward Pointers
- Citations / references worth following: ...
- Open questions for me: ...

## Verdict
- Worth re-reading? [yes/no — why]
- Recommend to others learning this? [yes/no]
```

## Privacy & Sharing
If you intend to share/publish your mastery profile (e.g., on GitHub), be
deliberate about what goes in this folder. Add a `.gitignore` to exclude
copyrighted PDFs, license-restricted datasets, or anything personal.

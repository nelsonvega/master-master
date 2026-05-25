---
noteId: "0ce7c7d0585f11f1afcc8fb24c7595a4"
tags: []

---

# Mastery Viewer

A small React + Express app that **renders every section of a Mastery Profile** generated from the [`mastery-template/`](../mastery-template/) scaffold. Configure one or more **root folders**, and the app auto-discovers every subfolder that contains a `mastery-profile.yaml` and lets you browse them all in one place.

## What it shows

- **Sidebar** — search box, "+ Add root" button, then every configured root with its profiles grouped beneath it. Roots can be expanded/collapsed, renamed (double-click), and removed. Profile cards show topic, domain, Dreyfus level, KC count, and sprint window.
- **Overview tab** — mastery declaration thresholds, current OKRs, measurement plan, source-coverage audit, metacognition cadence, generation provenance
- **Knowledge Components tab** — sortable KC table with type chips, Bloom target, difficulty bars, dependencies, current mastery probability (vs threshold), and source citations
- **Learning Path tab** — Phase 0 → 5 rail with duration, target KCs, exit criteria
- **Sources tab** — grouped by type (book / paper / course / doc / talk / dataset / repository / person / community) with status chips, coverage banner, profile-declared counts
- **Files tab** — full file tree with Markdown rendering and YAML pretty-print

## Multiple roots

Roots are stored locally in `~/.mastery-viewer-config.json` as a list:

```json
{
  "roots": [
    { "path": "D:/src/master", "label": "Personal" },
    { "path": "C:/work/mastery", "label": "Work" }
  ]
}
```

Migration from the legacy single-root format (`{"rootPath": "..."}`) is automatic on first run.

## Quick start

```bash
# Windows
start.bat

# macOS / Linux / WSL
./start.sh
```

First run installs dependencies (~30 seconds). Subsequent runs just start the server.

When it opens at <http://localhost:5173>:

1. Click **Configure** in the header
2. Enter your root path (default: `D:/src/master`) and press **Save & scan**
3. Pick a profile from the sidebar

Configuration is persisted to `~/.mastery-viewer-config.json`.

## Architecture

```
mastery-viewer/
├── server.mjs                ← Express API on port 3001
├── vite.config.js            ← Vite dev server on port 5173 with /api proxy
├── src/
│   ├── main.jsx              ← React entry
│   ├── App.jsx               ← Top-level layout + sidebar
│   ├── api.js                ← Fetch wrapper for /api/*
│   ├── styles.css            ← Dark theme, ~350 lines
│   └── components/
│       ├── Configuration.jsx ← Root-path editor
│       ├── ProfileView.jsx   ← Tabbed profile viewer
│       ├── Overview.jsx      ← Mastery definition + OKRs + measurement summary
│       ├── KCList.jsx        ← KC table with progress bars
│       ├── PhaseList.jsx     ← Phase 0 → 5 rail
│       ├── SourceList.jsx    ← Grouped source tables
│       ├── FileBrowser.jsx   ← File tree + content panel
│       ├── MarkdownView.jsx  ← react-markdown wrapper
│       └── Tabs.jsx
└── start.bat / start.sh      ← One-click launchers
```

## API

| Endpoint | Returns / accepts |
|----------|-------------------|
| `GET /api/config` | `{ roots: [{ path, label }] }` |
| `POST /api/roots` | body `{ path, label? }` — add a root |
| `PATCH /api/roots` | body `{ path, label }` — rename a root |
| `DELETE /api/roots` | body `{ path }` — remove a root |
| `GET /api/profiles` | `{ groups: [{ rootPath, rootLabel, exists, error, profiles: [...] }], total }` |
| `GET /api/profile?root=…&name=…` | `{ root, name, profile, manifest, sources, tree }` |
| `GET /api/profile/file?root=…&name=…&path=…` | `{ path, ext, content }` |

All paths are confined to a configured root — the server rejects `..` traversal and unknown roots.

## What a "profile" is

Any folder containing a `mastery-profile.yaml`. The yaml's `MasteryProfile:` block is parsed; the `.generation-manifest.yaml` (if present) supplies the sprint window and provenance; `09-resources/sources-manifest.yaml` (if present) drives the Sources tab.

You don't have to use the generator scripts — any folder following the schema works. Generated folders just come pre-filled.

## Customizing

- **Different ports**: set `MASTERY_VIEWER_PORT` env var (default 3001). Update the Vite proxy in `vite.config.js` if you change it.
- **Default root**: set `MASTERY_ROOT` env var before first run, or edit `~/.mastery-viewer-config.json` directly.
- **Production build**: `npm run build` produces `dist/`; serve with any static host. The API still needs to run separately.

## Requirements

- Node.js ≥ 18
- npm (or pnpm/yarn — adjust `start.*` accordingly)

## Limitations / not yet built

- Read-only — no editing of profile files from the UI (open the file in your editor)
- No live reload of profile data when files change on disk (refresh the browser)
- No KC dependency-graph visualisation (the Mermaid diagram in `kc-dependency-graph.md` renders as code)
- No multi-profile comparison

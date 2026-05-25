---
noteId: "9f86db00587111f1afcc8fb24c7595a4"
tags: []

---

# mastery-mcp

**Model Context Protocol server for the Mastery Profile system.**

Once installed, any MCP-aware client (Claude Desktop, Claude Code, Continue, Cursor, etc.) on your machine can call the mastery system as tools — list profiles, read/write files, run the generator, replace source manifests, follow the agent fill-from-source protocol. The server shares its configuration with the React viewer (`~/.mastery-viewer-config.json`), so roots added in the viewer are visible to MCP and vice versa.

## Install

### Windows
```cmd
install.bat
```

### macOS / Linux
```bash
./install.sh
```

The installer runs `pip install --user -e .`, registering a `mastery-mcp` console script. Requires Python ≥ 3.10.

## Register with your MCP client

### Claude Desktop

Edit `claude_desktop_config.json` (the installer prints the path for your OS) and merge in:

```json
{
  "mcpServers": {
    "mastery": {
      "command": "mastery-mcp",
      "env": {
        "MASTERY_HOME": "D:/src/master/master-master"
      }
    }
  }
}
```

`MASTERY_HOME` is optional — the server auto-detects `master-master/` when the `mastery-mcp` entry point launches. Set it only if you moved the folder.

Restart Claude Desktop. The mastery server appears in the tool tray.

**If `mastery-mcp` is not on PATH** (common on Windows when `pip install --user` puts scripts in an AppData folder), use the `python -m` form instead:

```json
{
  "mcpServers": {
    "mastery": {
      "command": "python",
      "args": ["-m", "mastery_mcp.server"],
      "env": { "MASTERY_HOME": "D:/src/master/master-master" }
    }
  }
}
```

This avoids the PATH issue entirely — Python finds the installed package by name.

### Claude Code

Add the MCP via the CLI:
```bash
claude mcp add mastery mastery-mcp
```

### Generic stdio client

The server speaks MCP over stdio. Any compliant client can spawn `mastery-mcp` as a subprocess.

## Tools exposed

| Category | Tool | What it does |
|----------|------|--------------|
| **Config** | `list_roots` | Enumerate registered root folders |
| | `add_root(path, label?)` | Register a new root |
| | `remove_root(path)` | Deregister a root (files on disk untouched) |
| **Discovery** | `list_profiles(root_filter?)` | Every profile across roots, with topic/domain/Dreyfus/sprint |
| | `get_profile(root, name)` | Full profile YAML + manifest + sources + file tree |
| | `read_profile_file(root, name, path)` | Read any file inside a profile |
| | `list_profile_files(root, name)` | Tree of the profile folder |
| **Generation** | `create_profile(root, topic, ...)` | Generate a brand-new profile (calls `scripts/generate-mastery.py`) |
| | `regenerate_profile(root, name, ...)` | **DESTRUCTIVE** — `--force` regenerate over an existing folder |
| **Editing** | `write_profile_file(root, name, path, content)` | Overwrite a file inside a profile |
| | `update_sources(root, name, sources_yaml)` | Replace just `09-resources/sources-manifest.yaml` (validates YAML) |
| | `update_kc_mastery(root, name, kc_id, probability)` | Surgically update one entry in `current_state.kc_mastery_vector` |
| **Reference** | `get_agent_protocol(root?, name?)` | Read `AGENT-FILL-FROM-SOURCE.md` (profile copy preferred, falls back to template) |
| | `get_canonical_report` | Read `master-plan-agent.md` (the framework source of truth) |
| | `get_template_file(path)` | Read any file under `mastery-template/` |
| **Diagnostics** | `system_info` | Confirm paths, generator availability, registered roots |

All paths are confined to registered roots; the server rejects `..` traversal and unknown roots.

## Quick demos (in your MCP client)

> **You**: List my mastery profiles
> **Claude** (using `list_profiles`): You have 1 profile — Data Science Mathematics at `D:/src/master/master-data-science-math`, currently at Novice level...

> **You**: Add a root at `~/projects/learning`
> **Claude** (using `add_root`): Registered. You now have 2 roots. No profiles found in the new one yet.

> **You**: Generate a profile for "Linear Algebra" in the master root, 12 hours/week, 60 days
> **Claude** (using `create_profile`): Generated `mastery-linear-algebra/` with 29 file substitutions. Sprint window 2026-05-25 → 2026-07-24...

> **You**: I just finished reading "Convex Optimization" by Boyd. Fill out the linear algebra profile from it.
> **Claude** (using `get_agent_protocol` then iterating with `list_profile_files` / `read_profile_file` / `write_profile_file` / `update_sources`): [follows the 8-step protocol, reports back]

## Environment variables

| Var | Purpose | Default |
|-----|---------|---------|
| `MASTERY_HOME` | Path to the `master-master/` folder (the system root) | auto-detected from this package's location, or `D:/src/master/master-master` |
| `MASTERY_GENERATOR` | Path to `generate-mastery.py` | `$MASTERY_HOME/scripts/generate-mastery.py` |
| `MASTERY_PYTHON` | Python interpreter for invoking the generator | `sys.executable` |

## Local development / debugging

Test the server interactively without an MCP client:
```bash
mcp dev mastery-mcp
```

Or call `system_info` after registration to verify the server can see your master-master folder.

## Architecture

```
mastery-mcp/
├── pyproject.toml                       # hatch build, mcp[cli]+pyyaml deps
├── README.md                            # this file
├── install.bat / install.sh             # one-shot installers
├── claude_desktop_config.example.json   # ready-to-merge snippet
└── src/mastery_mcp/
    ├── __init__.py
    └── server.py                        # FastMCP server with all tools
```

## Why this exists

The mastery system's three previous surfaces require physical proximity to the repo:

- `scripts/generate-mastery.*` — terminal in `master-master/`
- `mastery-viewer/` — local web app in `master-master/mastery-viewer/`
- `mastery-template/` — file paths under `master-master/`

The MCP server makes the **same capabilities** available from any MCP client, so an agent or chat session running anywhere on the machine can read your profiles, run the generator, and follow `AGENT-FILL-FROM-SOURCE.md` against a book you have open. The viewer and MCP server share their root configuration, so the two surfaces stay coherent.

## Safety guarantees

- **Confined to registered roots.** Any tool that touches a profile resolves through `_profile_dir()`, which both verifies the root is in the config and rejects paths that escape the root after normalisation.
- **YAML validated before write.** `update_sources` and `update_kc_mastery` run YAML through `yaml.safe_load` before writing.
- **`regenerate_profile` is the only destructive tool.** It's clearly labelled as such, requires the topic, and shells out to the generator with `--force` — the user must explicitly invoke it.
- **No global filesystem access.** `read_profile_file`/`write_profile_file` only operate on registered profiles, not arbitrary paths.

"""
MCP server for the Mastery Profile system (master-master).

Exposes the mastery viewer / generator as tools so any MCP client (Claude
Desktop, Claude Code, Continue, etc.) can list profiles, read/write profile
files, regenerate profiles, replace source manifests, and follow the
agent fill-from-source protocol — from anywhere on the machine.

Shared state with the React viewer: both read/write the same
~/.mastery-viewer-config.json, so adding a root in one is visible in the other.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Optional

import yaml
from mcp.server.fastmcp import FastMCP

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

HOME = Path.home()
STATE_FILE = HOME / ".mastery-viewer-config.json"

# Best-effort detection of master-master/. Override with MASTERY_HOME env var.
def _detect_mastery_home() -> Path:
    env = os.environ.get("MASTERY_HOME")
    if env and Path(env).is_dir():
        return Path(env).resolve()
    # Walk up from this file looking for a master-plan-agent.md
    here = Path(__file__).resolve()
    for ancestor in [here, *here.parents]:
        candidate = ancestor / "master-plan-agent.md"
        if candidate.exists():
            return ancestor
    # Last-resort: the documented install location.
    fallback = Path("D:/src/master/master-master")
    return fallback if fallback.exists() else Path.cwd()


MASTERY_HOME = _detect_mastery_home()
GENERATOR_DEFAULT = MASTERY_HOME / "scripts" / "generate-mastery.py"
GENERATOR = Path(os.environ.get("MASTERY_GENERATOR", str(GENERATOR_DEFAULT)))
PYTHON_BIN = os.environ.get("MASTERY_PYTHON") or sys.executable

mcp = FastMCP("mastery")


# ---------------------------------------------------------------------------
# State (shared with mastery-viewer)
# ---------------------------------------------------------------------------

def _load_state() -> dict:
    if not STATE_FILE.exists():
        return {"roots": []}
    try:
        data = json.loads(STATE_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {"roots": []}
    # Migrate legacy single-root config (matches the server.mjs migration)
    if "rootPath" in data and "roots" not in data:
        data = {"roots": [{"path": data["rootPath"], "label": ""}]}
        _save_state(data)
    if not isinstance(data.get("roots"), list):
        data["roots"] = []
    return data


def _save_state(data: dict) -> None:
    STATE_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def _normalize(p: str) -> Path:
    return Path(str(p).replace("\\", "/")).resolve()


def _root_for(path: str) -> Optional[dict]:
    target = _normalize(path)
    for r in _load_state().get("roots", []):
        if _normalize(r["path"]) == target:
            return r
    return None


def _profile_dir(root: str, name: str) -> Path:
    """Resolve <root>/<name>, refusing if root isn't registered or the
    result escapes the root (defence-in-depth path traversal check)."""
    r = _root_for(root)
    if not r:
        raise ValueError(f"unknown root: {root}")
    root_resolved = _normalize(r["path"])
    target = (root_resolved / name).resolve()
    if not str(target).startswith(str(root_resolved)):
        raise ValueError("path escapes root")
    return target


def _safe_yaml_load(path: Path) -> Any:
    if not path.exists():
        return None
    try:
        return yaml.safe_load(path.read_text(encoding="utf-8"))
    except Exception as exc:
        return {"_parse_error": str(exc)}


def _build_tree(root: Path) -> list[dict]:
    items: list[dict] = []
    for entry in sorted(root.iterdir(), key=lambda e: (not e.is_dir(), e.name.lower())):
        rel = entry.relative_to(root).as_posix()
        if entry.is_dir():
            items.append({
                "type": "dir", "name": entry.name, "path": rel,
                "children": _build_tree(entry),
            })
        else:
            items.append({"type": "file", "name": entry.name, "path": rel})
    return items


# ---------------------------------------------------------------------------
# Tools: configuration
# ---------------------------------------------------------------------------

@mcp.tool()
def list_roots() -> list[dict]:
    """List every root folder the mastery system scans for profiles.

    Returns: list of { path, label } entries. Roots are stored in
    ~/.mastery-viewer-config.json and shared with the React viewer.
    """
    return _load_state().get("roots", [])


@mcp.tool()
def add_root(path: str, label: str = "") -> dict:
    """Register a new root folder.

    Args:
        path: absolute folder path that contains mastery-<topic>/ sub-folders.
        label: short human-readable label (optional).
    """
    state = _load_state()
    norm = _normalize(path)
    if any(_normalize(r["path"]) == norm for r in state.get("roots", [])):
        return {"ok": False, "error": "root already registered", "roots": state.get("roots", [])}
    state.setdefault("roots", []).append({"path": str(path), "label": label})
    _save_state(state)
    return {"ok": True, "roots": state["roots"]}


@mcp.tool()
def remove_root(path: str) -> dict:
    """Deregister a root. Profile files on disk are not deleted."""
    state = _load_state()
    norm = _normalize(path)
    before = len(state.get("roots", []))
    state["roots"] = [r for r in state.get("roots", []) if _normalize(r["path"]) != norm]
    if len(state["roots"]) == before:
        return {"ok": False, "error": "root not found"}
    _save_state(state)
    return {"ok": True, "roots": state["roots"]}


# ---------------------------------------------------------------------------
# Tools: discovery
# ---------------------------------------------------------------------------

@mcp.tool()
def list_profiles(root_filter: Optional[str] = None) -> list[dict]:
    """List every mastery profile across all configured roots.

    Args:
        root_filter: optional root path to restrict the listing to one root.

    Returns: list of profile summaries with topic, domain, Dreyfus level,
    sprint window, hours/week, target days, and KC count.
    """
    state = _load_state()
    out = []
    for r in state.get("roots", []):
        if root_filter and _normalize(r["path"]) != _normalize(root_filter):
            continue
        root_dir = Path(r["path"])
        if not root_dir.exists():
            continue
        for sub in sorted(root_dir.iterdir(), key=lambda p: p.name.lower()):
            if not sub.is_dir():
                continue
            profile_yaml = sub / "mastery-profile.yaml"
            if not profile_yaml.exists():
                continue
            data = _safe_yaml_load(profile_yaml) or {}
            p = data.get("MasteryProfile", {}) if isinstance(data, dict) else {}
            manifest = _safe_yaml_load(sub / ".generation-manifest.yaml") or {}
            out.append({
                "rootPath": r["path"],
                "rootLabel": r.get("label", ""),
                "name": sub.name,
                "path": str(sub),
                "topic": (p.get("topic") or {}).get("name") or manifest.get("topic") or sub.name,
                "domain": (p.get("topic") or {}).get("domain") or manifest.get("domain") or "",
                "dreyfus": (p.get("current_state") or {}).get("dreyfus_level") or manifest.get("dreyfus_level_start") or "",
                "sprintStart": manifest.get("sprint_start") or "",
                "sprintEnd": manifest.get("sprint_end") or "",
                "hoursPerWeek": manifest.get("hours_per_week"),
                "targetDays": manifest.get("target_days"),
                "overallScore": (p.get("current_state") or {}).get("overall_mastery_score") or 0,
                "kcCount": len(p.get("knowledge_components") or []),
            })
    return out


@mcp.tool()
def get_profile(root: str, name: str) -> dict:
    """Get the full data of one mastery profile.

    Returns: { root, name, profile, manifest, sources, tree }
    """
    profile_dir = _profile_dir(root, name)
    if not profile_dir.exists():
        return {"error": "profile not found", "root": root, "name": name}
    profile_data = _safe_yaml_load(profile_dir / "mastery-profile.yaml") or {}
    return {
        "root": root,
        "name": name,
        "path": str(profile_dir),
        "profile": profile_data.get("MasteryProfile", {}) if isinstance(profile_data, dict) else {},
        "manifest": _safe_yaml_load(profile_dir / ".generation-manifest.yaml"),
        "sources": _safe_yaml_load(profile_dir / "09-resources" / "sources-manifest.yaml"),
        "tree": _build_tree(profile_dir),
    }


@mcp.tool()
def read_profile_file(root: str, name: str, path: str) -> str:
    """Read a single file inside a mastery profile.

    Args:
        path: relative to the profile root, e.g. '00-orientation/domain-map.md'.
    """
    profile_dir = _profile_dir(root, name)
    target = (profile_dir / path).resolve()
    if not str(target).startswith(str(profile_dir.resolve())):
        raise ValueError("path escapes profile root")
    if not target.exists():
        raise FileNotFoundError(f"{path} (in {name})")
    return target.read_text(encoding="utf-8")


@mcp.tool()
def write_profile_file(root: str, name: str, path: str, content: str) -> dict:
    """Write content to a file inside a mastery profile (overwrites).

    Use to update KC files, drills, notes, scorecard log, etc. Always read
    the file first if you intend an edit rather than a wholesale replace.
    Parent directories are created automatically.
    """
    profile_dir = _profile_dir(root, name)
    target = (profile_dir / path).resolve()
    if not str(target).startswith(str(profile_dir.resolve())):
        raise ValueError("path escapes profile root")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    return {"ok": True, "path": str(target), "bytes": len(content.encode("utf-8"))}


@mcp.tool()
def list_profile_files(root: str, name: str) -> list[dict]:
    """Return the file tree of a profile as nested { type, name, path, children? } entries."""
    profile_dir = _profile_dir(root, name)
    if not profile_dir.exists():
        return []
    return _build_tree(profile_dir)


# ---------------------------------------------------------------------------
# Tools: generator (create + regenerate)
# ---------------------------------------------------------------------------

def _run_generator(args: list[str], timeout: int = 300) -> dict:
    if not GENERATOR.exists():
        return {"ok": False, "error": f"generator not found at {GENERATOR}"}
    try:
        proc = subprocess.run(
            [PYTHON_BIN, str(GENERATOR), *args],
            capture_output=True, text=True, timeout=timeout,
        )
    except subprocess.TimeoutExpired:
        return {"ok": False, "error": "generator timed out"}
    return {
        "ok": proc.returncode == 0,
        "code": proc.returncode,
        "stdout": proc.stdout,
        "stderr": proc.stderr,
        "command": [str(GENERATOR), *args],
    }


def _build_gen_args(*, topic, domain, hours_per_week, target_days, dreyfus,
                     goal, prior_knowledge, output=None, output_dir=None,
                     sources_yaml=None, force=False) -> tuple[list[str], Optional[str]]:
    args: list[str] = [topic]
    if domain:          args += ["--domain", str(domain)]
    if hours_per_week:  args += ["--hours-per-week", str(hours_per_week)]
    if target_days:     args += ["--target-days", str(target_days)]
    if dreyfus:         args += ["--dreyfus", str(dreyfus)]
    if goal:            args += ["--goal", str(goal)]
    if prior_knowledge: args += ["--prior-knowledge", str(prior_knowledge)]
    if output:          args += ["--output", str(output)]
    elif output_dir:    args += ["--output-dir", str(output_dir)]
    tmp = None
    if sources_yaml:
        # Validate before writing
        try:
            yaml.safe_load(sources_yaml)
        except Exception as exc:
            raise ValueError(f"sources_yaml is not valid YAML: {exc}")
        fd, tmp = tempfile.mkstemp(prefix="mastery-mcp-sources-", suffix=".yaml")
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(sources_yaml)
        args += ["--sources", tmp]
    if force:
        args.append("--force")
    return args, tmp


@mcp.tool()
def create_profile(
    root: str,
    topic: str,
    domain: str = "",
    hours_per_week: int = 10,
    target_days: int = 90,
    dreyfus: str = "Novice",
    goal: str = "",
    prior_knowledge: str = "",
    sources_yaml: Optional[str] = None,
) -> dict:
    """Generate a NEW mastery profile in a registered root.

    Args:
        root: registered root path (must be in list_roots()).
        topic: topic name (required, e.g. "Options Pricing and Greeks").
        domain: parent domain (e.g. "Quantitative Finance").
        hours_per_week: study hours / week (default 10).
        target_days: sprint length (default 90).
        dreyfus: starting level — Novice / AdvancedBeginner / Competent / Proficient / Expert.
        goal: one-sentence ultimate goal.
        prior_knowledge: one-sentence prior-knowledge summary.
        sources_yaml: optional sources-manifest.yaml content to pre-seed.
    """
    r = _root_for(root)
    if not r:
        return {"ok": False, "error": f"unknown root: {root}"}
    tmp = None
    try:
        args, tmp = _build_gen_args(
            topic=topic, domain=domain, hours_per_week=hours_per_week,
            target_days=target_days, dreyfus=dreyfus, goal=goal,
            prior_knowledge=prior_knowledge, output_dir=r["path"],
            sources_yaml=sources_yaml, force=False,
        )
        return _run_generator(args)
    except ValueError as exc:
        return {"ok": False, "error": str(exc)}
    finally:
        if tmp:
            try: os.unlink(tmp)
            except Exception: pass


@mcp.tool()
def regenerate_profile(
    root: str,
    name: str,
    topic: str,
    domain: str = "",
    hours_per_week: int = 10,
    target_days: int = 90,
    dreyfus: str = "Novice",
    goal: str = "",
    prior_knowledge: str = "",
    sources_yaml: Optional[str] = None,
) -> dict:
    """DESTRUCTIVE — re-run the generator over an existing profile with --force.

    The existing folder is wiped and rebuilt from the template. Markdown
    content the user wrote (KCs, journal, transfers) is lost. Use only
    after explicit user confirmation.
    """
    try:
        profile_dir = _profile_dir(root, name)
    except ValueError as exc:
        return {"ok": False, "error": str(exc)}
    if not profile_dir.exists():
        return {"ok": False, "error": "profile not found"}
    tmp = None
    try:
        args, tmp = _build_gen_args(
            topic=topic, domain=domain, hours_per_week=hours_per_week,
            target_days=target_days, dreyfus=dreyfus, goal=goal,
            prior_knowledge=prior_knowledge, output=str(profile_dir),
            sources_yaml=sources_yaml, force=True,
        )
        return _run_generator(args)
    except ValueError as exc:
        return {"ok": False, "error": str(exc)}
    finally:
        if tmp:
            try: os.unlink(tmp)
            except Exception: pass


# ---------------------------------------------------------------------------
# Tools: sources & KCs
# ---------------------------------------------------------------------------

@mcp.tool()
def update_sources(root: str, name: str, sources_yaml: str) -> dict:
    """Replace 09-resources/sources-manifest.yaml in a profile (safe — no other files touched).

    Validates YAML before writing.
    """
    try:
        yaml.safe_load(sources_yaml)
    except Exception as exc:
        return {"ok": False, "error": f"invalid YAML: {exc}"}
    profile_dir = _profile_dir(root, name)
    if not profile_dir.exists():
        return {"ok": False, "error": "profile not found"}
    target = profile_dir / "09-resources" / "sources-manifest.yaml"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(sources_yaml, encoding="utf-8")
    return {"ok": True, "path": str(target)}


@mcp.tool()
def update_kc_mastery(root: str, name: str, kc_id: str, probability: float) -> dict:
    """Update the mastery probability of a single KC in mastery-profile.yaml.

    Only edits current_state.kc_mastery_vector. Leaves everything else intact.
    """
    if not (0.0 <= float(probability) <= 1.0):
        return {"ok": False, "error": "probability must be between 0 and 1"}
    profile_dir = _profile_dir(root, name)
    profile_path = profile_dir / "mastery-profile.yaml"
    if not profile_path.exists():
        return {"ok": False, "error": "mastery-profile.yaml not found"}
    data = _safe_yaml_load(profile_path) or {}
    if not isinstance(data, dict) or "MasteryProfile" not in data:
        return {"ok": False, "error": "profile yaml has unexpected shape"}
    mp = data["MasteryProfile"]
    state = mp.setdefault("current_state", {})
    vec = state.get("kc_mastery_vector")
    if not isinstance(vec, dict):
        vec = {}
        state["kc_mastery_vector"] = vec
    vec[kc_id] = float(probability)
    profile_path.write_text(yaml.safe_dump(data, sort_keys=False, allow_unicode=True), encoding="utf-8")
    return {"ok": True, "kc_id": kc_id, "probability": float(probability)}


# ---------------------------------------------------------------------------
# Tools: reference documents (the framework and the protocol)
# ---------------------------------------------------------------------------

@mcp.tool()
def get_agent_protocol(root: Optional[str] = None, name: Optional[str] = None) -> str:
    """Read AGENT-FILL-FROM-SOURCE.md — the protocol an agent follows when
    handed a book / paper / course to populate a profile.

    Tries the named profile's copy first; falls back to the template original.
    """
    if root and name:
        try:
            f = _profile_dir(root, name) / "AGENT-FILL-FROM-SOURCE.md"
            if f.exists():
                return f.read_text(encoding="utf-8")
        except Exception:
            pass
    template_copy = MASTERY_HOME / "mastery-template" / "AGENT-FILL-FROM-SOURCE.md"
    if template_copy.exists():
        return template_copy.read_text(encoding="utf-8")
    return f"AGENT-FILL-FROM-SOURCE.md not found (looked in {template_copy})"


@mcp.tool()
def get_canonical_report() -> str:
    """Read master-plan-agent.md — the canonical framework document.

    All schema, mental models, KPIs, and the template prompt live here.
    """
    target = MASTERY_HOME / "master-plan-agent.md"
    if not target.exists():
        return f"master-plan-agent.md not found at {target}"
    return target.read_text(encoding="utf-8")


@mcp.tool()
def get_template_file(path: str) -> str:
    """Read any file under mastery-template/ (e.g. '01-knowledge-components/kcs/KC-000-template.md')."""
    template_root = (MASTERY_HOME / "mastery-template").resolve()
    target = (template_root / path).resolve()
    if not str(target).startswith(str(template_root)):
        raise ValueError("path escapes template root")
    if not target.exists():
        raise FileNotFoundError(f"template file not found: {path}")
    return target.read_text(encoding="utf-8")


@mcp.tool()
def system_info() -> dict:
    """Diagnostic — paths, versions, registered root count.

    Run this first if anything misbehaves to confirm the server is pointed
    at the right master-master folder.
    """
    return {
        "mastery_home": str(MASTERY_HOME),
        "generator": str(GENERATOR),
        "generator_exists": GENERATOR.exists(),
        "python": PYTHON_BIN,
        "state_file": str(STATE_FILE),
        "state_file_exists": STATE_FILE.exists(),
        "roots": _load_state().get("roots", []),
    }


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main() -> None:
    """Run the MCP server over stdio (the standard MCP transport)."""
    mcp.run()


if __name__ == "__main__":
    main()

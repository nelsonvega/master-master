// Tiny Express server that exposes mastery-profile folders via a JSON API.
// Multiple roots are supported; the local config is persisted to the user's
// home directory. Safe-path checks prevent escaping any configured root.

import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.MASTERY_VIEWER_PORT || 3001;
const STATE_FILE = process.env.MASTERY_STATE_FILE
  || path.join(os.homedir(), ".mastery-viewer-config.json");
const DEFAULT_ROOT = process.env.MASTERY_ROOT
  || process.env.MASTERY_ROOTS_DIR
  || "D:/src/master";
const SERVE_STATIC = process.env.MASTERY_VIEWER_MODE === "production";
const STATIC_DIR = process.env.MASTERY_VIEWER_DIST
  || path.resolve(__dirname, "dist");

// ---- Docker host↔container path translation -------------------------------
// When the viewer runs inside a container, the user types HOST paths
// (e.g. "D:/src/master") but the container can only `fs.readdir` the
// bind-mounted equivalents (e.g. "/data/0"). A list of mappings is passed
// in via the MASTERY_PATH_MAP env var:
//
//   MASTERY_PATH_MAP="D:/src/master=/data/0;C:/work/mastery=/data/1;…"
//
// Each entry is host_prefix=container_prefix. Translation tries each entry
// in order and returns the first match. If no mapping is configured the
// translator is a no-op (native install / single-bind-mount legacy mode).
//
// Legacy support: if MASTERY_PATH_MAP isn't set, fall back to the older
// single MASTERY_HOST_DATA_PATH / MASTERY_DATA_MOUNT pair.

function parsePathMap(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[;\n]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf("=");
      if (idx < 0) return null;
      const host = line.slice(0, idx).trim().replace(/\\/g, "/").replace(/\/+$/, "");
      const container = line.slice(idx + 1).trim().replace(/\\/g, "/").replace(/\/+$/, "");
      return host && container ? { host, container } : null;
    })
    .filter(Boolean);
}

let PATH_MAP = parsePathMap(process.env.MASTERY_PATH_MAP);
if (PATH_MAP.length === 0 && process.env.MASTERY_HOST_DATA_PATH) {
  PATH_MAP = [{
    host: process.env.MASTERY_HOST_DATA_PATH.replace(/\\/g, "/").replace(/\/+$/, ""),
    container: (process.env.MASTERY_DATA_MOUNT || "/data").replace(/\\/g, "/").replace(/\/+$/, ""),
  }];
}
const TRANSLATE_ENABLED = PATH_MAP.length > 0;

function toContainerPath(p) {
  if (!p) return p;
  const norm = String(p).replace(/\\/g, "/").replace(/\/+$/, "");
  if (!TRANSLATE_ENABLED) return norm;
  const normLower = norm.toLowerCase();
  for (const { host, container } of PATH_MAP) {
    const hostLower = host.toLowerCase();
    if (normLower === hostLower) return container;
    if (normLower.startsWith(hostLower + "/")) {
      return container + norm.slice(host.length);
    }
    // Already a container path under this mapping? pass through.
    if (norm === container || norm.startsWith(container + "/")) return norm;
  }
  return p; // unmapped — fs op will ENOENT
}

function isMappedHostPath(p) {
  if (!TRANSLATE_ENABLED || !p) return true; // native mode → everything is "mapped"
  const norm = String(p).replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  return PATH_MAP.some(({ host, container }) =>
    norm === host.toLowerCase()
    || norm.startsWith(host.toLowerCase() + "/")
    || norm === container.toLowerCase()
    || norm.startsWith(container.toLowerCase() + "/")
  );
}

const PYTHON = process.env.MASTERY_PYTHON || "python";
const GENERATOR = process.env.MASTERY_GENERATOR ||
  path.resolve(__dirname, "..", "scripts", "generate-mastery.py");

// state shape:
//   { roots: [{ path: "/abs/path", label: "optional" }] }
let state = { roots: [] };

async function loadState() {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    // migrate legacy single-root config
    if (parsed.rootPath && !Array.isArray(parsed.roots)) {
      state = { roots: [{ path: parsed.rootPath, label: "" }] };
      await saveState();
      return;
    }
    if (Array.isArray(parsed.roots)) {
      state.roots = parsed.roots
        .filter((r) => r && typeof r.path === "string" && r.path.trim())
        .map((r) => ({ path: r.path.trim(), label: r.label || "" }));
    }
  } catch {
    // first run — seed with default
    state.roots = [{ path: DEFAULT_ROOT, label: "" }];
    await saveState();
  }
}

async function saveState() {
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
}

const app = express();
app.use(cors());
app.use(express.json());

// --- helpers ----------------------------------------------------------------

function normalizePath(p) {
  return path.normalize(String(p || "").trim()).replace(/[\/\\]+$/, "");
}

function findRoot(rootPath) {
  const n = normalizePath(rootPath);
  return state.roots.find((r) => normalizePath(r.path) === n) || null;
}

function safeJoin(root, ...parts) {
  // Translate the root from host- to container-form before joining;
  // idempotent for already-container paths.
  const fsRoot = toContainerPath(root);
  const normalized = path.normalize(path.join(fsRoot, ...parts));
  const rootNormalized = path.normalize(fsRoot);
  if (!normalized.startsWith(rootNormalized)) {
    throw new Error("path escapes root");
  }
  return normalized;
}

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function isMasteryProfile(dirPath) {
  return await exists(path.join(dirPath, "mastery-profile.yaml"));
}

async function readYamlSafe(filePath) {
  try {
    const text = await fs.readFile(filePath, "utf-8");
    return yaml.load(text);
  } catch (err) {
    console.warn(`[mastery-viewer] failed to parse ${filePath}: ${err.message}`);
    return null;
  }
}

async function listProfilesUnder(rootPath, rootLabel) {
  const out = [];
  // Use the container-side path for filesystem ops; keep `rootPath` (host)
  // for everything we return to the client.
  const fsRoot = toContainerPath(rootPath);
  if (!(await exists(fsRoot))) return { profiles: out, exists: false };
  let entries;
  try {
    entries = await fs.readdir(fsRoot, { withFileTypes: true });
  } catch (err) {
    console.warn(`[mastery-viewer] readdir failed for ${fsRoot}: ${err.message}`);
    return { profiles: out, exists: true, error: err.message };
  }
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const fsDir = path.join(fsRoot, e.name);
    if (!(await isMasteryProfile(fsDir))) continue;
    const yamlData = await readYamlSafe(path.join(fsDir, "mastery-profile.yaml"));
    const profile = yamlData?.MasteryProfile || {};
    let manifest = null;
    if (await exists(path.join(fsDir, ".generation-manifest.yaml"))) {
      manifest = await readYamlSafe(path.join(fsDir, ".generation-manifest.yaml"));
    }
    out.push({
      rootPath,
      rootLabel: rootLabel || "",
      name: e.name,
      // Display path stays in host form so the UI shows what the user typed.
      path: path.posix.join(rootPath.replace(/\\/g, "/"), e.name),
      topic: profile?.topic?.name || manifest?.topic || e.name,
      domain: profile?.topic?.domain || manifest?.domain || "",
      dreyfus: profile?.current_state?.dreyfus_level || manifest?.dreyfus_level_start || "",
      lastAssessed: profile?.current_state?.last_assessed || manifest?.generated_at || "",
      sprintStart: manifest?.sprint_start || "",
      sprintEnd: manifest?.sprint_end || "",
      hoursPerWeek: manifest?.hours_per_week ?? null,
      targetDays: manifest?.target_days ?? null,
      overallScore: profile?.current_state?.overall_mastery_score ?? 0,
      kcCount: (profile?.knowledge_components || []).length,
    });
  }
  return { profiles: out, exists: true };
}

async function buildTree(rootDir) {
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const items = [];
    for (const e of entries) {
      const full = path.join(dir, e.name);
      const rel = path.relative(rootDir, full).replaceAll("\\", "/");
      if (e.isDirectory()) {
        items.push({ type: "dir", name: e.name, path: rel, children: await walk(full) });
      } else {
        items.push({ type: "file", name: e.name, path: rel });
      }
    }
    items.sort((a, b) => {
      if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return items;
  }
  return walk(rootDir);
}

function getProfileDir(rootPath, name) {
  const root = findRoot(rootPath);
  if (!root) throw new Error(`unknown root: ${rootPath}`);
  return safeJoin(root.path, name);
}

// --- routes -----------------------------------------------------------------

app.get("/api/config", (_req, res) => {
  res.json({ roots: state.roots });
});

// add a root
app.post("/api/roots", async (req, res) => {
  const { path: p, label } = req.body || {};
  if (typeof p !== "string" || !p.trim()) {
    return res.status(400).json({ error: "path required" });
  }
  const normalized = normalizePath(p);
  if (state.roots.some((r) => normalizePath(r.path) === normalized)) {
    return res.status(409).json({ error: "root already added" });
  }
  // In Docker mode, refuse paths that aren't under a mounted prefix —
  // the container would never be able to see them. Return a structured
  // error so the UI can show the actual mount list.
  if (TRANSLATE_ENABLED && !isMappedHostPath(p)) {
    return res.status(422).json({
      error: "path is outside any Docker bind-mount",
      detail: "The dashboard runs in a container that can only see folders explicitly bind-mounted at start. Add this path to MASTERY_PATHS in .env and rerun run.bat to make it accessible.",
      mappings: PATH_MAP,
      attempted: p,
    });
  }
  state.roots.push({ path: normalized, label: (label || "").trim() });
  await saveState();
  res.json({ roots: state.roots });
});

// update a root's label
app.patch("/api/roots", async (req, res) => {
  const { path: p, label } = req.body || {};
  if (typeof p !== "string" || !p.trim()) {
    return res.status(400).json({ error: "path required" });
  }
  const root = findRoot(p);
  if (!root) return res.status(404).json({ error: "root not found" });
  root.label = (label || "").trim();
  await saveState();
  res.json({ roots: state.roots });
});

// remove a root
app.delete("/api/roots", async (req, res) => {
  const { path: p } = req.body || {};
  if (typeof p !== "string" || !p.trim()) {
    return res.status(400).json({ error: "path required" });
  }
  const n = normalizePath(p);
  const before = state.roots.length;
  state.roots = state.roots.filter((r) => normalizePath(r.path) !== n);
  if (state.roots.length === before) {
    return res.status(404).json({ error: "root not found" });
  }
  await saveState();
  res.json({ roots: state.roots });
});

// aggregate profiles across all roots
app.get("/api/profiles", async (_req, res) => {
  try {
    const groups = [];
    let total = 0;
    for (const r of state.roots) {
      const { profiles, exists: rootExists, error } = await listProfilesUnder(r.path, r.label);
      total += profiles.length;
      groups.push({
        rootPath: r.path,
        rootLabel: r.label,
        exists: rootExists,
        error: error || null,
        profiles,
      });
    }
    res.json({ groups, total });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get("/api/profile", async (req, res) => {
  try {
    const rootPath = String(req.query.root || "");
    const name = String(req.query.name || "");
    if (!rootPath || !name) return res.status(400).json({ error: "root and name required" });
    const dir = getProfileDir(rootPath, name);
    if (!(await exists(dir))) return res.status(404).json({ error: "profile not found" });
    const profilePath = path.join(dir, "mastery-profile.yaml");
    const profile = (await readYamlSafe(profilePath))?.MasteryProfile || {};
    let manifest = null;
    if (await exists(path.join(dir, ".generation-manifest.yaml"))) {
      manifest = await readYamlSafe(path.join(dir, ".generation-manifest.yaml"));
    }
    let sources = null;
    const sourcesPath = path.join(dir, "09-resources", "sources-manifest.yaml");
    if (await exists(sourcesPath)) {
      sources = await readYamlSafe(sourcesPath);
    }
    const tree = await buildTree(dir);
    res.json({ root: rootPath, name, profile, manifest, sources, tree });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// --- generator + source-editor endpoints ---------------------------------

function buildGeneratorArgs({ topic, domain, hoursPerWeek, targetDays, dreyfus, goal, priorKnowledge, output, outputDir, sourcesFile, force }) {
  const args = [topic];
  if (domain)         args.push("--domain", String(domain));
  if (hoursPerWeek)   args.push("--hours-per-week", String(hoursPerWeek));
  if (targetDays)     args.push("--target-days", String(targetDays));
  if (dreyfus)        args.push("--dreyfus", String(dreyfus));
  if (goal)           args.push("--goal", String(goal));
  if (priorKnowledge) args.push("--prior-knowledge", String(priorKnowledge));
  if (output)         args.push("--output", String(output));
  else if (outputDir) args.push("--output-dir", String(outputDir));
  if (sourcesFile)    args.push("--sources", String(sourcesFile));
  if (force)          args.push("--force");
  return args;
}

function runGenerator(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(PYTHON, [GENERATOR, ...args], {
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => { stdout += d.toString(); });
    child.stderr.on("data", (d) => { stderr += d.toString(); });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ ok: true, stdout, stderr, code });
      else reject(Object.assign(new Error(`generator exited ${code}`), { stdout, stderr, code }));
    });
  });
}

async function writeTempSources(yamlContent) {
  if (!yamlContent) return null;
  // Validate before writing
  yaml.load(yamlContent);
  const p = path.join(os.tmpdir(), `mastery-sources-${Date.now()}-${process.pid}.yaml`);
  await fs.writeFile(p, yamlContent, "utf-8");
  return p;
}

// POST /api/profile/create — create a NEW profile in a root
app.post("/api/profile/create", async (req, res) => {
  const body = req.body || {};
  const root = findRoot(body.root);
  if (!root) return res.status(400).json({ error: "unknown root" });
  if (!body.topic || !String(body.topic).trim()) {
    return res.status(400).json({ error: "topic is required" });
  }
  let tmp = null;
  try {
    tmp = await writeTempSources(body.sourcesYaml);
    const args = buildGeneratorArgs({
      topic: String(body.topic).trim(),
      domain: body.domain,
      hoursPerWeek: body.hoursPerWeek,
      targetDays: body.targetDays,
      dreyfus: body.dreyfus,
      goal: body.goal,
      priorKnowledge: body.priorKnowledge,
      outputDir: root.path,
      sourcesFile: tmp,
      force: false,
    });
    const result = await runGenerator(args);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message, stdout: err.stdout || "", stderr: err.stderr || "" });
  } finally {
    if (tmp) { try { await fs.unlink(tmp); } catch {} }
  }
});

// POST /api/profile/regenerate — re-run generator on existing folder (destructive)
app.post("/api/profile/regenerate", async (req, res) => {
  const body = req.body || {};
  const root = findRoot(body.root);
  if (!root) return res.status(400).json({ error: "unknown root" });
  if (!body.name) return res.status(400).json({ error: "name is required" });
  const dir = safeJoin(root.path, body.name);
  if (!(await exists(dir))) return res.status(404).json({ error: "profile not found" });
  if (!body.topic) return res.status(400).json({ error: "topic is required" });

  let tmp = null;
  try {
    tmp = await writeTempSources(body.sourcesYaml);
    const args = buildGeneratorArgs({
      topic: String(body.topic).trim(),
      domain: body.domain,
      hoursPerWeek: body.hoursPerWeek,
      targetDays: body.targetDays,
      dreyfus: body.dreyfus,
      goal: body.goal,
      priorKnowledge: body.priorKnowledge,
      output: dir,
      sourcesFile: tmp,
      force: true,
    });
    const result = await runGenerator(args);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message, stdout: err.stdout || "", stderr: err.stderr || "" });
  } finally {
    if (tmp) { try { await fs.unlink(tmp); } catch {} }
  }
});

// PUT /api/profile/sources — replace ONLY the source manifest (safe, no regenerate)
app.put("/api/profile/sources", async (req, res) => {
  const body = req.body || {};
  const root = findRoot(body.root);
  if (!root) return res.status(400).json({ error: "unknown root" });
  if (!body.name) return res.status(400).json({ error: "name is required" });
  const dir = safeJoin(root.path, body.name);
  if (!(await exists(dir))) return res.status(404).json({ error: "profile not found" });
  if (typeof body.content !== "string") {
    return res.status(400).json({ error: "content (YAML string) is required" });
  }
  try { yaml.load(body.content); }
  catch (e) { return res.status(400).json({ error: `invalid YAML: ${e.message}` }); }

  const targetDir = path.join(dir, "09-resources");
  await fs.mkdir(targetDir, { recursive: true });
  const target = path.join(targetDir, "sources-manifest.yaml");
  await fs.writeFile(target, body.content, "utf-8");
  res.json({ ok: true, path: target });
});

// GET /api/generator/info — report generator availability for the UI
app.get("/api/generator/info", async (_req, res) => {
  const available = await exists(GENERATOR);
  res.json({ python: PYTHON, generator: GENERATOR, available });
});

// GET /api/environment — let the UI know whether host↔container path
// translation is active and what the mappings look like. The frontend uses
// this to show inline hints in the "Add root" dialog.
app.get("/api/environment", (_req, res) => {
  res.json({
    containerized: TRANSLATE_ENABLED,
    mappings: PATH_MAP,
    viewerMode: process.env.MASTERY_VIEWER_MODE || "dev",
    stateFile: STATE_FILE,
  });
});

app.get("/api/profile/file", async (req, res) => {
  try {
    const rootPath = String(req.query.root || "");
    const name = String(req.query.name || "");
    const rel = String(req.query.path || "");
    if (!rootPath || !name || !rel) {
      return res.status(400).json({ error: "root, name, path required" });
    }
    const dir = getProfileDir(rootPath, name);
    const full = safeJoin(dir, rel);
    if (!(await exists(full))) return res.status(404).json({ error: "file not found" });
    const text = await fs.readFile(full, "utf-8");
    const ext = path.extname(full).slice(1).toLowerCase();
    res.json({ path: rel, ext, content: text });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// --- production: serve the built React app on the same port -----------------
// Registered AFTER all /api/* routes so the SPA fallback never shadows them.

if (SERVE_STATIC) {
  app.use(express.static(STATIC_DIR));
  // SPA fallback: anything not /api/* and not a static asset returns index.html.
  app.get(/^\/(?!api\/).*/, async (_req, res) => {
    const indexPath = path.join(STATIC_DIR, "index.html");
    if (!(await exists(indexPath))) {
      return res.status(500).send(`mastery-viewer: ${indexPath} missing — was the React app built?`);
    }
    res.sendFile(indexPath);
  });
}

// --- start ------------------------------------------------------------------

await loadState();
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[mastery-viewer api] http://localhost:${PORT}`);
  console.log(`[mastery-viewer api] state file: ${STATE_FILE}`);
  console.log(`[mastery-viewer api] mode: ${SERVE_STATIC ? "production (serving static)" : "api-only (Vite dev front-end)"}`);
  if (TRANSLATE_ENABLED) {
    console.log(`[mastery-viewer api] path translation: ${PATH_MAP.length} mapping(s)`);
    for (const { host, container } of PATH_MAP) {
      console.log(`  · ${host}  →  ${container}`);
    }
  } else {
    console.log(`[mastery-viewer api] path translation: disabled (no MASTERY_PATH_MAP / MASTERY_HOST_DATA_PATH)`);
  }
  console.log(`[mastery-viewer api] roots: ${state.roots.length}`);
  for (const r of state.roots) {
    console.log(`  · ${r.path}${r.label ? ` (${r.label})` : ""}`);
  }
});

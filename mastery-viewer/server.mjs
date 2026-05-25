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
const STATE_FILE = path.join(os.homedir(), ".mastery-viewer-config.json");
const DEFAULT_ROOT = process.env.MASTERY_ROOT || "D:/src/master";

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
  const normalized = path.normalize(path.join(root, ...parts));
  const rootNormalized = path.normalize(root);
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
  if (!(await exists(rootPath))) return { profiles: out, exists: false };
  let entries;
  try {
    entries = await fs.readdir(rootPath, { withFileTypes: true });
  } catch (err) {
    console.warn(`[mastery-viewer] readdir failed for ${rootPath}: ${err.message}`);
    return { profiles: out, exists: true, error: err.message };
  }
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const dir = path.join(rootPath, e.name);
    if (!(await isMasteryProfile(dir))) continue;
    const yamlData = await readYamlSafe(path.join(dir, "mastery-profile.yaml"));
    const profile = yamlData?.MasteryProfile || {};
    let manifest = null;
    if (await exists(path.join(dir, ".generation-manifest.yaml"))) {
      manifest = await readYamlSafe(path.join(dir, ".generation-manifest.yaml"));
    }
    out.push({
      rootPath,
      rootLabel: rootLabel || "",
      name: e.name,
      path: dir,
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

// --- start ------------------------------------------------------------------

await loadState();
app.listen(PORT, () => {
  console.log(`[mastery-viewer api] http://localhost:${PORT}`);
  console.log(`[mastery-viewer api] roots: ${state.roots.length}`);
  for (const r of state.roots) {
    console.log(`  · ${r.path}${r.label ? ` (${r.label})` : ""}`);
  }
});

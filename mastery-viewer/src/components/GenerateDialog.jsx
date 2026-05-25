// Generate / Regenerate a Mastery Profile from the dashboard.
// mode="new"        → call POST /api/profile/create
// mode="regenerate" → call POST /api/profile/regenerate (destructive, --force)

import { useEffect, useState } from "react";
import { api } from "../api.js";

const DREYFUS_LEVELS = ["Novice", "AdvancedBeginner", "Competent", "Proficient", "Expert"];

const DEFAULT_SOURCES_TEMPLATE = `# sources-manifest.yaml
# Declare every source that feeds this mastery.
# Each entry MUST cite which KCs it covers (see Part 5A of master-plan-agent.md).
sources:
  - id: SRC-001
    type: book
    title: ""
    authors: []
    year: 0
    difficulty: 3
    depth: intermediate
    covers_kcs: []
    status: queued

coverage:
  uncovered_kcs: []
  thin_coverage_kcs: []
`;

export default function GenerateDialog({ mode, root, name, prefill, sourcesYaml, onClose, onDone }) {
  const isRegen = mode === "regenerate";
  const [topic, setTopic]                 = useState(prefill?.topic || "");
  const [domain, setDomain]               = useState(prefill?.domain || "");
  const [hoursPerWeek, setHoursPerWeek]   = useState(prefill?.hoursPerWeek ?? 10);
  const [targetDays, setTargetDays]       = useState(prefill?.targetDays ?? 90);
  const [dreyfus, setDreyfus]             = useState(prefill?.dreyfus || "Novice");
  const [goal, setGoal]                   = useState(prefill?.goal || "");
  const [priorKnowledge, setPriorKnowledge] = useState(prefill?.priorKnowledge || "");
  const [sources, setSources]             = useState(sourcesYaml || DEFAULT_SOURCES_TEMPLATE);
  const [includeSources, setIncludeSources] = useState(Boolean(sourcesYaml));
  const [running, setRunning]             = useState(false);
  const [output, setOutput]               = useState("");
  const [error, setError]                 = useState("");
  const [confirmed, setConfirmed]         = useState(!isRegen);

  // Fill the topic with the folder name as a starting point when regenerating
  useEffect(() => {
    if (isRegen && !topic && name) setTopic(prefill?.topic || name);
  }, [isRegen, name, prefill, topic]);

  const submit = async (e) => {
    e.preventDefault();
    if (!topic.trim()) { setError("Topic is required."); return; }
    if (isRegen && !confirmed) {
      setError("You must confirm that markdown content will be regenerated.");
      return;
    }
    setRunning(true);
    setError("");
    setOutput("");
    const payload = {
      root,
      topic: topic.trim(),
      domain: domain.trim(),
      hoursPerWeek: Number(hoursPerWeek) || undefined,
      targetDays: Number(targetDays) || undefined,
      dreyfus,
      goal: goal.trim(),
      priorKnowledge: priorKnowledge.trim(),
      sourcesYaml: includeSources ? sources : undefined,
    };
    try {
      const result = isRegen
        ? await api.regenerateProfile({ ...payload, name })
        : await api.createProfile(payload);
      const blob = (result.stdout || "") + (result.stderr ? `\n[stderr]\n${result.stderr}` : "");
      setOutput(blob || "(no output)");
      // Small delay so the user sees the success message
      setTimeout(() => onDone?.(result), 800);
    } catch (err) {
      const e = err;
      const detail = [
        e.message,
        e.stdout ? `\n[stdout]\n${e.stdout}` : "",
        e.stderr ? `\n[stderr]\n${e.stderr}` : "",
      ].join("");
      setError(detail.trim());
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={running ? undefined : onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>
            {isRegen ? "⚡ Upgrade / regenerate profile" : "✨ Create a new profile"}
          </h2>
          <button className="modal-close" onClick={onClose} disabled={running} title="Close">×</button>
        </header>

        <form className="modal-body modal-body-grid" onSubmit={submit}>
          <div className="modal-meta">
            <div className="modal-kv">
              <span className="modal-kv-k">Root</span>
              <code className="modal-kv-v">{root || "—"}</code>
            </div>
            {isRegen && (
              <div className="modal-kv">
                <span className="modal-kv-k">Folder</span>
                <code className="modal-kv-v">{name}</code>
              </div>
            )}
          </div>

          {isRegen && (
            <label className="warning-block">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              <div>
                <strong>I understand this is destructive.</strong>
                <div className="warning-detail">
                  The existing folder will be wiped and rebuilt from the template.
                  Any markdown content you wrote (KC files, journal entries, transfer tasks,
                  reflections) will be lost. <code>mastery-profile.yaml</code> structure
                  and the new sources manifest will replace what's there.
                </div>
              </div>
            </label>
          )}

          <div className="form-grid-2">
            <label className="form-label">
              Topic
              <input
                type="text" required value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder='e.g. "Data Science Mathematics"'
                spellCheck={false} autoFocus={!isRegen}
              />
            </label>
            <label className="form-label">
              Domain
              <input
                type="text" value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder='e.g. "Quantitative Finance"'
                spellCheck={false}
              />
            </label>

            <label className="form-label">
              Hours / week
              <input
                type="number" min="1" max="80" value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
              />
            </label>
            <label className="form-label">
              Target days
              <input
                type="number" min="7" max="365" value={targetDays}
                onChange={(e) => setTargetDays(e.target.value)}
              />
            </label>

            <label className="form-label">
              Dreyfus level
              <select value={dreyfus} onChange={(e) => setDreyfus(e.target.value)}>
                {DREYFUS_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <div /> {/* spacer */}

            <label className="form-label span-2">
              Ultimate goal (one sentence)
              <input
                type="text" value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder='e.g. "Pass the SOA P / Probability exam"'
                spellCheck={false}
              />
            </label>

            <label className="form-label span-2">
              Prior knowledge (one sentence)
              <input
                type="text" value={priorKnowledge}
                onChange={(e) => setPriorKnowledge(e.target.value)}
                placeholder='e.g. "Solid Python, basic stats"'
                spellCheck={false}
              />
            </label>
          </div>

          <details className="sources-disclosure" open={includeSources}>
            <summary
              onClick={(e) => { e.preventDefault(); setIncludeSources((v) => !v); }}
            >
              <input
                type="checkbox" checked={includeSources}
                onChange={(e) => setIncludeSources(e.target.checked)}
                onClick={(e) => e.stopPropagation()}
              />
              <span>Pre-seed the source manifest with this YAML</span>
              <span className="sources-disclosure-hint">
                {includeSources ? "Will replace 09-resources/sources-manifest.yaml" : "Optional"}
              </span>
            </summary>
            {includeSources && (
              <textarea
                className="sources-editor"
                value={sources}
                onChange={(e) => setSources(e.target.value)}
                rows={14}
                spellCheck={false}
              />
            )}
          </details>

          {error && <div className="modal-error">⚠ <pre>{error}</pre></div>}
          {output && !error && (
            <div className="modal-success">
              <strong>✓ Done.</strong>
              <pre>{output}</pre>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={running}>
              Cancel
            </button>
            <button
              type="submit"
              className={`btn-primary ${isRegen ? "btn-danger" : ""}`}
              disabled={running || (isRegen && !confirmed)}
            >
              {running
                ? (isRegen ? "Regenerating…" : "Generating…")
                : (isRegen ? "⚡ Regenerate" : "✨ Generate")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

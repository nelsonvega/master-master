import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function AddRootDialog({ existing, onSubmit, onClose }) {
  const [path, setPath] = useState("");
  const [label, setLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [env, setEnv] = useState(null);

  useEffect(() => {
    api.getEnvironment().then(setEnv).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const p = path.trim();
    if (!p) {
      setError("Path is required.");
      return;
    }
    if (existing.some((r) => norm(r) === norm(p))) {
      setError("That path is already configured.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(p, label.trim());
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>Add a root folder</h2>
          <button className="modal-close" onClick={onClose} title="Close">×</button>
        </header>

        <form className="modal-body" onSubmit={submit}>
          <p className="modal-help">
            A <strong>root</strong> is any folder that contains sub-folders with a
            <code> mastery-profile.yaml</code> in them. The viewer scans roots to
            discover profiles.
          </p>

          {env?.containerized && (
            <div className="docker-hint">
              <span className="docker-hint-mark">🐳</span>
              <div>
                <strong>Running in Docker.</strong> {env.mappings?.length || 0} host{" "}
                folder{env.mappings?.length === 1 ? "" : "s"} bind-mounted.
                Paste any path under one of these — the server translates host
                paths to the container side automatically:
                {env.mappings?.length > 0 && (
                  <ul className="docker-hint-list">
                    {env.mappings.map((m, i) => (
                      <li key={i}>
                        <code>{m.host}</code>{" "}
                        <span className="muted">→ {m.container}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="docker-hint-extra">
                  To add another mount, edit <code>MASTERY_PATHS</code> in <code>.env</code>{" "}
                  and rerun <code>run.bat</code>.
                </div>
              </div>
            </div>
          )}

          <label className="form-label">
            Path
            <input
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="e.g. D:/src/master  or  /home/you/projects/mastery"
              autoFocus
              spellCheck={false}
            />
          </label>

          <label className="form-label">
            Label (optional)
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Work, Personal, Research"
              spellCheck={false}
            />
            <span className="form-hint">
              Used in the sidebar instead of the folder name. Leave blank to use the path tail.
            </span>
          </label>

          {error && <div className="modal-error">⚠ {error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Adding…" : "Add root"}
            </button>
          </div>
        </form>

        <details className="modal-help-extra">
          <summary>Examples</summary>
          <ul>
            <li><code>D:/src/master</code> — Windows path with forward slashes</li>
            <li><code>D:\src\master</code> — Windows path with back-slashes</li>
            <li><code>/home/you/projects/mastery</code> — POSIX path</li>
          </ul>
        </details>
      </div>
    </div>
  );
}

function norm(p) {
  return String(p || "").replace(/[\/\\]+/g, "/").replace(/\/+$/, "").toLowerCase();
}

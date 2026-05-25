// Source-only edit. Replaces 09-resources/sources-manifest.yaml without
// regenerating anything else. Safe action.

import { useState } from "react";
import { api } from "../api.js";

export default function SourceEditDialog({ root, name, currentYaml, onClose, onSaved }) {
  const [content, setContent] = useState(currentYaml || "");
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      await api.updateSources(root, name, content);
      setSuccess(true);
      setTimeout(() => onSaved?.(content), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={saving ? undefined : onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>📚 Edit source manifest</h2>
          <button className="modal-close" onClick={onClose} disabled={saving}>×</button>
        </header>

        <form className="modal-body" onSubmit={submit}>
          <p className="modal-help">
            Replaces <code>09-resources/sources-manifest.yaml</code> in this profile.
            Markdown files (KCs, journal, etc.) are <strong>not</strong> touched.
            Every required KC should have ≥ 1 primary source (Part 5A).
          </p>

          <textarea
            className="sources-editor sources-editor-tall"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck={false}
            placeholder="sources:&#10;  - id: SRC-001&#10;    type: book&#10;    title: …&#10;    covers_kcs: [KC-001]"
          />

          {error && <div className="modal-error">⚠ <pre>{error}</pre></div>}
          {success && <div className="modal-success"><strong>✓ Sources updated.</strong></div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving || !content.trim()}>
              {saving ? "Saving…" : "💾 Save sources"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

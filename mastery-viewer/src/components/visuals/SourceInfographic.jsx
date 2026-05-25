// Visual source breakdown — type counts, status distribution, coverage status.

const TYPE_META = {
  book:        { icon: "📕", color: "#7dd3fc" },
  paper:       { icon: "📄", color: "#a78bfa" },
  course:      { icon: "🎓", color: "#4ade80" },
  doc:         { icon: "📘", color: "#38bdf8" },
  talk:        { icon: "🎤", color: "#fbbf24" },
  dataset:     { icon: "💾", color: "#f472b6" },
  repository:  { icon: "⌨", color: "#22d3ee" },
  person:      { icon: "👤", color: "#fb923c" },
  community:   { icon: "💬", color: "#94a3b8" },
};

const STATUS_ORDER = ["queued", "active", "reading", "done", "skimmed", "reference", "dropped"];

export default function SourceInfographic({ sources, profile }) {
  const items = sources?.sources || [];
  const coverage = sources?.coverage || profile?.sources?.coverage || {};

  if (items.length === 0) {
    return (
      <div className="kc-empty">
        <div className="kc-empty-mark">📚</div>
        <p>No sources declared yet.</p>
        <p className="muted">Add books, papers, courses, docs, talks, datasets, or repos to <code>09-resources/sources-manifest.yaml</code>.</p>
      </div>
    );
  }

  // Group by type
  const byType = {};
  for (const s of items) {
    const t = s.type || "other";
    if (!byType[t]) byType[t] = [];
    byType[t].push(s);
  }

  // Status counts
  const statusCounts = {};
  for (const s of items) {
    const st = s.status || "queued";
    statusCounts[st] = (statusCounts[st] || 0) + 1;
  }

  return (
    <div className="source-info">
      {/* Coverage banner */}
      <div className={`coverage-card ${coverage.every_required_kc_has_primary_source ? "ok" : "warn"}`}>
        <div className="coverage-card-icon">
          {coverage.every_required_kc_has_primary_source ? "✓" : "⚠"}
        </div>
        <div className="coverage-card-text">
          <div className="coverage-card-title">
            {coverage.every_required_kc_has_primary_source
              ? "Every required KC has a primary source"
              : "Source coverage not yet complete"}
          </div>
          <div className="coverage-card-detail">
            {(coverage.uncovered_kcs || []).length > 0 && (
              <span>Uncovered: <strong>{coverage.uncovered_kcs.length}</strong> KC{coverage.uncovered_kcs.length === 1 ? "" : "s"} · </span>
            )}
            {(coverage.thin_coverage_kcs || []).length > 0 && (
              <span>Thin: <strong>{coverage.thin_coverage_kcs.length}</strong> · </span>
            )}
            Per Part 5A, every required KC needs ≥ 1 primary source.
          </div>
        </div>
      </div>

      {/* Type breakdown */}
      <div className="source-types-grid">
        {Object.entries(byType).map(([type, list]) => {
          const meta = TYPE_META[type] || { icon: "•", color: "var(--text-muted)" };
          return (
            <div key={type} className="source-type-card" style={{ borderColor: meta.color }}>
              <div className="source-type-icon" style={{ color: meta.color }}>{meta.icon}</div>
              <div className="source-type-num">{list.length}</div>
              <div className="source-type-label">{type}{list.length === 1 ? "" : "s"}</div>
            </div>
          );
        })}
      </div>

      {/* Status distribution as a stacked bar */}
      <div className="source-status-block">
        <div className="source-status-title">Status breakdown</div>
        <div className="source-status-bar">
          {STATUS_ORDER.filter(s => statusCounts[s]).map((status) => {
            const pct = (statusCounts[status] / items.length) * 100;
            return (
              <div
                key={status}
                className={`source-status-segment status-${status}`}
                style={{ width: `${pct}%` }}
                title={`${status}: ${statusCounts[status]}`}
              >
                {pct > 8 && <span>{status}</span>}
              </div>
            );
          })}
        </div>
        <div className="source-status-legend">
          {STATUS_ORDER.filter(s => statusCounts[s]).map((status) => (
            <span key={status} className="source-status-legend-item">
              <span className={`source-status-dot status-${status}`} />
              {status} <strong>{statusCounts[status]}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Top items per type, compact list */}
      <div className="source-list-block">
        {Object.entries(byType).map(([type, list]) => {
          const meta = TYPE_META[type] || { icon: "•", color: "var(--text-muted)" };
          return (
            <div key={type} className="source-type-list">
              <h4 className="source-type-list-head" style={{ borderColor: meta.color }}>
                <span style={{ color: meta.color }}>{meta.icon}</span> {type}
                <span className="source-count-inline">{list.length}</span>
              </h4>
              <ul className="source-items">
                {list.map((s) => (
                  <li key={s.id} className="source-item">
                    <code className="source-item-id">{s.id}</code>
                    <span className="source-item-title">{s.title || "(untitled)"}</span>
                    <span className={`status status-${s.status || "queued"}`}>{s.status || "queued"}</span>
                    {(s.covers_kcs || []).length > 0 && (
                      <span className="source-item-kcs">
                        {(s.covers_kcs || []).map(kc => <code key={kc}>{kc}</code>)}
                      </span>
                    )}
                    {s.url && <a href={s.url} target="_blank" rel="noreferrer noopener" className="source-item-link">↗</a>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

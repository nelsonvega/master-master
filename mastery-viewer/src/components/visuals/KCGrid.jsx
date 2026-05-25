// Visual KC grid — each KC as a card with type colour, difficulty, progress.

const TYPE_META = {
  conceptual:    { color: "var(--accent)",     icon: "◆" },
  procedural:    { color: "var(--ok)",         icon: "▶" },
  strategic:     { color: "var(--warn)",       icon: "✦" },
  metacognitive: { color: "#a78bfa",           icon: "◎" },
};

export default function KCGrid({ kcs = [], vector = {}, required = [] }) {
  if (kcs.length === 0) {
    return (
      <div className="kc-empty">
        <div className="kc-empty-mark">▦</div>
        <p>No Knowledge Components defined yet.</p>
        <p className="muted">Declare them in <code>mastery-profile.yaml</code> under <code>knowledge_components:</code></p>
      </div>
    );
  }

  const reqSet = new Set(required);
  const mastered = kcs.filter(kc => {
    const v = vector[kc.id];
    return v != null && v >= (kc.mastery_threshold ?? 0.85);
  }).length;
  const inProgress = kcs.filter(kc => {
    const v = vector[kc.id];
    return v != null && v > 0 && v < (kc.mastery_threshold ?? 0.85);
  }).length;
  const notStarted = kcs.length - mastered - inProgress;

  return (
    <div className="kc-grid-wrap">
      <div className="kc-summary-row">
        <KCSummary num={kcs.length} label="Total KCs" />
        <KCSummary num={mastered} label="Mastered" tone="ok" />
        <KCSummary num={inProgress} label="In progress" tone="info" />
        <KCSummary num={notStarted} label="Not started" tone="muted" />
        <KCSummary num={reqSet.size || "—"} label="Required" tone="accent" />
      </div>
      <div className="kc-grid">
        {kcs.map((kc) => {
          const meta = TYPE_META[kc.type] || TYPE_META.conceptual;
          const v = vector[kc.id];
          const threshold = kc.mastery_threshold ?? 0.85;
          const ratio = v != null ? Math.max(0, Math.min(1, v)) : 0;
          const isRequired = reqSet.has(kc.id);
          const isMastered = v != null && v >= threshold;

          return (
            <div className={`kc-card ${isMastered ? "kc-mastered" : ""}`} key={kc.id}>
              <div className="kc-card-band" style={{ background: meta.color }} />
              <div className="kc-card-body">
                <div className="kc-card-header">
                  <span className="kc-card-icon" style={{ color: meta.color }}>{meta.icon}</span>
                  <code className="kc-card-id">{kc.id}</code>
                  {isRequired && <span className="kc-required" title="Required for mastery">★</span>}
                </div>
                <div className="kc-card-name">{kc.name}</div>
                <div className="kc-card-meta">
                  <span className="kc-card-type" style={{ color: meta.color, borderColor: meta.color }}>
                    {kc.type}
                  </span>
                  <span className="kc-card-bloom">{kc.bloom_level_target}</span>
                  <Difficulty d={kc.difficulty} />
                </div>
                {(kc.depends_on || []).length > 0 && (
                  <div className="kc-card-deps">
                    needs:&nbsp;
                    {(kc.depends_on || []).map((id) => <code key={id}>{id}</code>)}
                  </div>
                )}
                <div className="kc-card-progress">
                  <div className="kc-progress-track">
                    <div
                      className="kc-progress-fill"
                      style={{
                        width: `${ratio * 100}%`,
                        background: isMastered ? "var(--ok)" : meta.color,
                      }}
                    />
                    <div className="kc-progress-threshold" style={{ left: `${threshold * 100}%` }} title={`Threshold ${threshold}`} />
                  </div>
                  <div className="kc-progress-text">
                    {v != null ? ratio.toFixed(2) : "—"}
                    <span className="muted"> / {threshold.toFixed(2)}</span>
                  </div>
                </div>
                {(kc.sources || []).length > 0 && (
                  <div className="kc-card-sources">
                    <span className="muted">sources:</span> {kc.sources.join(", ")}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KCSummary({ num, label, tone = "" }) {
  return (
    <div className={`kc-summary ${tone}`}>
      <div className="kc-summary-num">{num}</div>
      <div className="kc-summary-label">{label}</div>
    </div>
  );
}

function Difficulty({ d }) {
  const n = Math.max(0, Math.min(5, Number(d) || 0));
  return (
    <span className="kc-difficulty" title={`Difficulty ${n}/5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < n ? "diff-on" : "diff-off"} />
      ))}
    </span>
  );
}

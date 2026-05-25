// 5-dimension mastery scorecard, rendered as horizontal bars.

const DIMENSIONS = [
  { key: "kc",      label: "KC Coverage",       weight: 0.20, color: "var(--accent)"  },
  { key: "ret",     label: "Retention",         weight: 0.20, color: "#a78bfa"        },
  { key: "app",     label: "Application",       weight: 0.25, color: "var(--ok)"      },
  { key: "trans",   label: "Transfer",          weight: 0.20, color: "var(--accent-strong)" },
  { key: "meta",    label: "Metacognitive",     weight: 0.15, color: "var(--warn)"    },
];

export default function ScorecardBars({ scores = {}, overall = 0 }) {
  return (
    <div className="scorecard-bars">
      {DIMENSIONS.map((d) => {
        const v = Math.max(0, Math.min(1, Number(scores[d.key] || 0)));
        return (
          <div key={d.key} className="scorecard-row">
            <div className="scorecard-meta">
              <span className="scorecard-label">{d.label}</span>
              <span className="scorecard-weight">{Math.round(d.weight * 100)}%</span>
            </div>
            <div className="scorecard-bar">
              <div
                className="scorecard-bar-fill"
                style={{ width: `${v * 100}%`, background: d.color }}
              />
              <div className="scorecard-bar-target" style={{ left: "85%" }} title="Mastery target 0.85" />
            </div>
            <div className="scorecard-value">{v.toFixed(2)}</div>
          </div>
        );
      })}
      <div className="scorecard-overall">
        <span className="scorecard-overall-label">Overall</span>
        <span className="scorecard-overall-value">{Number(overall).toFixed(2)}</span>
        <span className="scorecard-overall-target">target ≥ 0.85</span>
      </div>
    </div>
  );
}

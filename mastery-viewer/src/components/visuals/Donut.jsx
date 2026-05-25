// Inline SVG donut/gauge. value ∈ [0, max]. Colour shifts at thresholds.

export default function Donut({
  value = 0,
  max = 1,
  size = 180,
  stroke = 16,
  label,
  sublabel,
  trackColor = "var(--bg-elev-2)",
  thresholds = [0.5, 0.75, 0.85], // amber/blue/green tiers
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, value / (max || 1)));
  const offset = c * (1 - ratio);

  let color = "var(--err)";
  if (ratio >= thresholds[2]) color = "var(--ok)";
  else if (ratio >= thresholds[1]) color = "var(--accent-strong)";
  else if (ratio >= thresholds[0]) color = "var(--warn)";

  return (
    <div className="donut-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={trackColor} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={color} strokeWidth={stroke}
                strokeDasharray={c} strokeDashoffset={offset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.4s" }} />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
              className="donut-num"
              style={{ fontSize: size * 0.22, fill: "var(--text)" }}>
          {ratio.toFixed(2)}
        </text>
      </svg>
      {label && <div className="donut-label">{label}</div>}
      {sublabel && <div className="donut-sublabel">{sublabel}</div>}
    </div>
  );
}

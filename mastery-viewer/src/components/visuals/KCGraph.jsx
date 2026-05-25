// SVG dependency graph of Knowledge Components.
// Layered (topological) layout — no external libs.

import { useMemo, useState } from "react";

const TYPE_COLORS = {
  conceptual:    "#7dd3fc",
  procedural:    "#4ade80",
  strategic:     "#fbbf24",
  metacognitive: "#a78bfa",
};

export default function KCGraph({ kcs = [], vector = {}, required = [] }) {
  const [hovered, setHovered] = useState(null);
  const { layout, edges, width, height } = useMemo(() => computeLayout(kcs), [kcs]);

  if (kcs.length === 0) {
    return (
      <div className="graph-empty">
        <p>Declare KCs with <code>depends_on:</code> relationships to see the graph.</p>
      </div>
    );
  }

  const reqSet = new Set(required);
  const isHighlighted = (id) => {
    if (!hovered) return null;
    if (id === hovered) return "primary";
    const e = edges.find(([from, to]) => (from === hovered && to === id) || (to === hovered && from === id));
    return e ? "secondary" : "dim";
  };

  return (
    <div className="kc-graph-frame">
      <div className="graph-legend">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <span key={type} className="graph-legend-item">
            <span className="graph-legend-swatch" style={{ background: color }} />
            <span>{type}</span>
          </span>
        ))}
        <span className="graph-legend-item">
          <span className="graph-legend-ring" />
          <span>required</span>
        </span>
        <span className="graph-legend-item">
          <span className="graph-legend-fill" />
          <span>fill = mastery probability</span>
        </span>
      </div>

      <div className="kc-graph-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width} height={height}
          className="kc-graph-svg"
        >
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4"
                    orient="auto">
              <path d="M0,0 L0,8 L6,4 z" fill="currentColor" opacity="0.6" />
            </marker>
            <pattern id="dotgrid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="rgba(125,211,252,0.06)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dotgrid)" />

          {/* Edges */}
          {edges.map(([from, to], i) => {
            const p1 = layout[from];
            const p2 = layout[to];
            if (!p1 || !p2) return null;
            const dx = p2.x - p1.x;
            const cx1 = p1.x + dx * 0.5;
            const cx2 = p2.x - dx * 0.5;
            const d = `M ${p1.x + 26} ${p1.y} C ${cx1} ${p1.y}, ${cx2} ${p2.y}, ${p2.x - 26} ${p2.y}`;
            const state = hovered
              ? (from === hovered || to === hovered ? "highlight" : "dim")
              : "default";
            return (
              <path key={i} d={d}
                    className={`graph-edge graph-edge-${state}`}
                    markerEnd="url(#arrowhead)" />
            );
          })}

          {/* Nodes */}
          {kcs.map((kc) => {
            const pos = layout[kc.id];
            if (!pos) return null;
            const type  = kc.type || "conceptual";
            const color = TYPE_COLORS[type] || TYPE_COLORS.conceptual;
            const v     = vector[kc.id];
            const m     = v != null ? Math.max(0, Math.min(1, v)) : 0;
            const threshold = kc.mastery_threshold ?? 0.85;
            const isReq    = reqSet.has(kc.id);
            const isDone   = v != null && v >= threshold;
            const state    = isHighlighted(kc.id);
            return (
              <g
                key={kc.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                className={`graph-node ${state ? "graph-node-" + state : ""}`}
                onMouseEnter={() => setHovered(kc.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Outer ring (required indicator) */}
                {isReq && <circle r="28" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="2 3" opacity="0.7" />}
                {/* Background ring */}
                <circle r="24" fill="rgba(13,15,20,0.85)" stroke={color} strokeWidth="2" />
                {/* Mastery fill */}
                <circle
                  r="24"
                  fill={color}
                  fillOpacity={m * 0.9}
                />
                {/* "Mastered" glow */}
                {isDone && (
                  <circle r="24" fill="none" stroke="#4ade80" strokeWidth="2.5" opacity="0.7" />
                )}
                {/* Difficulty pip (top-right) */}
                <text x="20" y="-16" className="graph-node-diff" fontSize="9">{kc.difficulty || ""}</text>
                {/* Label box */}
                <g transform="translate(30, -18)">
                  <text className="graph-node-id" fontSize="10">{kc.id}</text>
                  <text className="graph-node-name" fontSize="11" y="14"
                        textLength={Math.min(120, (kc.name || "").length * 6.4)}>
                    {truncate(kc.name || "", 18)}
                  </text>
                  <text className="graph-node-meta" fontSize="9" y="28" opacity="0.6">
                    {kc.bloom_level_target || ""}
                    {v != null ? ` · ${m.toFixed(2)}` : ""}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div className="graph-hover-card">
          <KCHoverDetail kc={kcs.find(k => k.id === hovered)} vector={vector} required={reqSet} edges={edges} />
        </div>
      )}
    </div>
  );
}

function KCHoverDetail({ kc, vector, required, edges }) {
  if (!kc) return null;
  const deps = edges.filter(([_, to]) => to === kc.id).map(([from]) => from);
  const enables = edges.filter(([from]) => from === kc.id).map(([_, to]) => to);
  const v = vector[kc.id];
  return (
    <div>
      <div className="graph-hover-id">{kc.id} {required.has(kc.id) ? <span className="graph-hover-req">★ required</span> : null}</div>
      <div className="graph-hover-name">{kc.name}</div>
      <div className="graph-hover-row"><span>type</span><strong>{kc.type}</strong></div>
      <div className="graph-hover-row"><span>bloom</span><strong>{kc.bloom_level_target}</strong></div>
      <div className="graph-hover-row"><span>difficulty</span><strong>{kc.difficulty}/5</strong></div>
      <div className="graph-hover-row"><span>mastery</span><strong>{v != null ? v.toFixed(2) : "—"} / {(kc.mastery_threshold ?? 0.85).toFixed(2)}</strong></div>
      {deps.length > 0 && (
        <div className="graph-hover-section">
          <span className="muted">depends on:</span> {deps.map(d => <code key={d}>{d}</code>)}
        </div>
      )}
      {enables.length > 0 && (
        <div className="graph-hover-section">
          <span className="muted">enables:</span> {enables.map(d => <code key={d}>{d}</code>)}
        </div>
      )}
    </div>
  );
}

// ---------- layout ---------------------------------------------------------

function computeLayout(kcs) {
  const byId = Object.fromEntries(kcs.map(kc => [kc.id, kc]));
  const layers = {};

  function depth(id, visiting = new Set()) {
    if (layers[id] !== undefined) return layers[id];
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const kc = byId[id];
    if (!kc) return 0;
    const deps = (kc.depends_on || []).filter(d => byId[d]);
    if (deps.length === 0) layers[id] = 0;
    else layers[id] = 1 + Math.max(...deps.map(d => depth(d, visiting)));
    return layers[id];
  }
  kcs.forEach(kc => depth(kc.id));

  // Group by layer
  const layerGroups = {};
  kcs.forEach(kc => {
    const L = layers[kc.id] ?? 0;
    if (!layerGroups[L]) layerGroups[L] = [];
    layerGroups[L].push(kc);
  });

  const maxLayer = Math.max(0, ...Object.keys(layerGroups).map(Number));
  const layerXSpacing = 220;
  const nodeYSpacing = 78;
  const padX = 60;
  const padY = 50;
  const layout = {};
  for (let L = 0; L <= maxLayer; L++) {
    const group = layerGroups[L] || [];
    // Centre-align around vertical midpoint
    const groupHeight = (group.length - 1) * nodeYSpacing;
    const startY = padY;
    group.forEach((kc, i) => {
      layout[kc.id] = {
        x: padX + L * layerXSpacing,
        y: startY + i * nodeYSpacing,
        layer: L,
      };
    });
  }

  const edges = [];
  for (const kc of kcs) {
    for (const dep of kc.depends_on || []) {
      if (byId[dep]) edges.push([dep, kc.id]);
    }
  }

  const tallest = Math.max(1, ...Object.values(layerGroups).map(g => g.length));
  const width  = padX * 2 + maxLayer * layerXSpacing + 180;
  const height = padY * 2 + (tallest - 1) * nodeYSpacing + 30;

  return { layout, edges, width, height };
}

function truncate(s, n) {
  return s.length <= n ? s : s.slice(0, n - 1) + "…";
}

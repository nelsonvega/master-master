// Bipartite map: sources on the left, KCs on the right, bezier curves
// connecting each source to the KCs it covers. Hover to spotlight links.

import { useMemo, useState } from "react";

const TYPE_META = {
  book:        { icon: "📕", color: "#7dd3fc" },
  paper:       { icon: "📄", color: "#a78bfa" },
  course:      { icon: "🎓", color: "#4ade80" },
  doc:         { icon: "📘", color: "#38bdf8" },
  talk:        { icon: "🎤", color: "#fbbf24" },
  dataset:     { icon: "💾", color: "#f472b6" },
  repository:  { icon: "⌨",  color: "#22d3ee" },
  person:      { icon: "👤", color: "#fb923c" },
  community:   { icon: "💬", color: "#94a3b8" },
};

export default function SourceConnectionMap({ sources = [], kcs = [], vector = {} }) {
  const [hover, setHover] = useState(null); // { kind: "source"|"kc", id }

  const { sNodes, kNodes, edges, width, height } = useMemo(
    () => computeBipartite(sources, kcs),
    [sources, kcs]
  );

  if (sources.length === 0 || kcs.length === 0) {
    return (
      <div className="graph-empty">
        <p>
          Declare both <strong>KCs</strong> and <strong>sources</strong> (with
          <code>covers_kcs:</code>) to see the connection map.
        </p>
      </div>
    );
  }

  const sourceLit = new Set();
  const kcLit = new Set();
  if (hover) {
    if (hover.kind === "source") {
      sourceLit.add(hover.id);
      edges.forEach(([s, k]) => { if (s === hover.id) kcLit.add(k); });
    } else {
      kcLit.add(hover.id);
      edges.forEach(([s, k]) => { if (k === hover.id) sourceLit.add(s); });
    }
  }

  const isFaded = (kind, id) => {
    if (!hover) return false;
    if (kind === "source") return !sourceLit.has(id);
    return !kcLit.has(id);
  };

  return (
    <div className="source-conn-frame">
      <div className="source-conn-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="source-conn-svg">
          {/* Edges */}
          {edges.map(([sId, kId], i) => {
            const s = sNodes[sId]; const k = kNodes[kId];
            if (!s || !k) return null;
            const dx = k.x - s.x;
            const path = `M ${s.x + 130} ${s.y} C ${s.x + 130 + dx * 0.45} ${s.y}, ${k.x - dx * 0.45} ${k.y}, ${k.x} ${k.y}`;
            const lit = hover && (
              (hover.kind === "source" && hover.id === sId) ||
              (hover.kind === "kc" && hover.id === kId)
            );
            const dim = hover && !lit;
            const color = TYPE_META[sources.find(x => x.id === sId)?.type]?.color || "#7dd3fc";
            return (
              <path
                key={i} d={path} fill="none"
                stroke={color}
                strokeWidth={lit ? 2 : 1}
                opacity={dim ? 0.06 : (lit ? 0.9 : 0.35)}
                className="source-conn-edge"
              />
            );
          })}

          {/* Source nodes (left column) */}
          {sources.map((src) => {
            const n = sNodes[src.id];
            if (!n) return null;
            const meta = TYPE_META[src.type] || { icon: "•", color: "#94a3b8" };
            const faded = isFaded("source", src.id);
            return (
              <g key={src.id}
                 transform={`translate(${n.x}, ${n.y - 14})`}
                 className={`source-conn-source ${faded ? "is-faded" : ""}`}
                 onMouseEnter={() => setHover({ kind: "source", id: src.id })}
                 onMouseLeave={() => setHover(null)}
              >
                <rect x="0" y="0" width="130" height="28" rx="6"
                      fill="rgba(13,15,20,0.85)" stroke={meta.color} strokeWidth="1.5" />
                <text x="9" y="18" fontSize="14">{meta.icon}</text>
                <text x="30" y="13" fontSize="10" className="src-id">{src.id}</text>
                <text x="30" y="24" fontSize="10" className="src-title">
                  {truncate(src.title || "(untitled)", 16)}
                </text>
              </g>
            );
          })}

          {/* KC nodes (right column) */}
          {kcs.map((kc) => {
            const n = kNodes[kc.id];
            if (!n) return null;
            const v = vector[kc.id];
            const m = v != null ? Math.max(0, Math.min(1, v)) : 0;
            const meta = {
              conceptual: "#7dd3fc",
              procedural: "#4ade80",
              strategic: "#fbbf24",
              metacognitive: "#a78bfa",
            };
            const color = meta[kc.type] || "#7dd3fc";
            const faded = isFaded("kc", kc.id);
            const noSources = !edges.some(([, k]) => k === kc.id);
            return (
              <g key={kc.id}
                 transform={`translate(${n.x}, ${n.y - 12})`}
                 className={`source-conn-kc ${faded ? "is-faded" : ""}`}
                 onMouseEnter={() => setHover({ kind: "kc", id: kc.id })}
                 onMouseLeave={() => setHover(null)}
              >
                {noSources && (
                  <circle cx="-8" cy="12" r="5" fill="#f87171" opacity="0.85">
                    <title>No source coverage — gap to close</title>
                  </circle>
                )}
                <circle cx="0" cy="12" r="6" fill={color} opacity={0.3 + m * 0.7} stroke={color} />
                <text x="14" y="9" fontSize="10" className="kc-id">{kc.id}</text>
                <text x="14" y="22" fontSize="11" className="kc-name">{truncate(kc.name || "", 22)}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="source-conn-legend">
        <span><span className="dot" style={{background:"#f87171"}}/> KC with no source coverage (gap)</span>
        <span>Hover any node to highlight its connections.</span>
      </div>
    </div>
  );
}

function computeBipartite(sources, kcs) {
  // Two columns. Source nodes on left, KC nodes on right.
  const leftX  = 40;
  const rightX = 470;
  const padY   = 30;
  const rowH   = 36;

  const sNodes = {};
  sources.forEach((s, i) => {
    sNodes[s.id] = { x: leftX, y: padY + i * rowH };
  });

  const kNodes = {};
  kcs.forEach((k, i) => {
    kNodes[k.id] = { x: rightX, y: padY + i * rowH };
  });

  const edges = [];
  for (const s of sources) {
    for (const kcId of (s.covers_kcs || [])) {
      if (kNodes[kcId]) edges.push([s.id, kcId]);
    }
  }

  const rows = Math.max(sources.length, kcs.length);
  const width  = rightX + 240;
  const height = padY * 2 + rows * rowH;

  return { sNodes, kNodes, edges, width, height };
}

function truncate(s, n) {
  return s.length <= n ? s : s.slice(0, n - 1) + "…";
}

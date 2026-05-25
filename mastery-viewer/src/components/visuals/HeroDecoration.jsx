// Decorative SVG that lives behind the hero — abstract layered curves
// hinting at "the journey from where you are to where mastery lives."

export default function HeroDecoration() {
  return (
    <svg
      className="hero-decoration"
      viewBox="0 0 800 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hd-grad-1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(125,211,252,0.18)" />
          <stop offset="100%" stopColor="rgba(125,211,252,0)" />
        </linearGradient>
        <linearGradient id="hd-grad-2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(167,139,250,0.14)" />
          <stop offset="100%" stopColor="rgba(167,139,250,0)" />
        </linearGradient>
        <linearGradient id="hd-grad-3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(74,222,128,0.12)" />
          <stop offset="100%" stopColor="rgba(74,222,128,0)" />
        </linearGradient>
      </defs>

      {/* Layered organic shapes */}
      <path d="M -50 200 C 100 130, 300 260, 500 180 S 850 100, 900 220 L 900 320 L -50 320 Z"
            fill="url(#hd-grad-1)" />
      <path d="M -50 240 C 150 180, 350 280, 550 220 S 850 140, 900 260 L 900 320 L -50 320 Z"
            fill="url(#hd-grad-2)" />
      <path d="M -50 270 C 200 230, 400 290, 600 250 S 850 200, 900 280 L 900 320 L -50 320 Z"
            fill="url(#hd-grad-3)" />

      {/* Constellation of small dots — KCs */}
      {[
        [60, 50], [120, 80], [200, 60], [280, 100], [340, 70],
        [420, 110], [500, 80], [580, 120], [660, 90], [720, 60],
        [180, 130], [400, 50], [600, 50], [260, 40],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.5 : 1.5}
                fill="rgba(125,211,252,0.5)" />
      ))}

      {/* Diagonal connector strokes — the "connections between things" motif */}
      <path d="M 60 50 Q 200 130, 340 70 T 660 90" fill="none"
            stroke="rgba(125,211,252,0.25)" strokeWidth="0.8" strokeDasharray="2 4" />
      <path d="M 180 130 Q 380 70, 500 80 T 720 60" fill="none"
            stroke="rgba(167,139,250,0.2)" strokeWidth="0.8" strokeDasharray="2 4" />
    </svg>
  );
}

// Editorial-style section header: serif number badge, decorative wave,
// then title + subtitle. Gives each section a distinct identity.

export default function SectionHeader({ number, title, subtitle, accent = "var(--accent-strong)" }) {
  return (
    <header className="ed-section-header">
      <div className="ed-number-row">
        <span className="ed-number" style={{ color: accent }}>{String(number).padStart(2, "0")}</span>
        <svg className="ed-decoration" width="120" height="14" viewBox="0 0 120 14" preserveAspectRatio="none">
          <path
            d="M 0 7 Q 15 0, 30 7 T 60 7 T 90 7 T 120 7"
            fill="none" stroke={accent} strokeWidth="1.5" opacity="0.5"
          />
          <circle cx="118" cy="7" r="2.5" fill={accent} />
        </svg>
      </div>
      <h2 className="ed-title">{title}</h2>
      {subtitle && <p className="ed-subtitle">{subtitle}</p>}
    </header>
  );
}

// Horizontal sprint timeline with start, today, end markers.

export default function SprintTimeline({ start, end, today = new Date() }) {
  if (!start || !end) {
    return <div className="sprint-empty muted">Sprint window not set — see <code>mastery-profile.yaml</code></div>;
  }
  const s = parseDate(start);
  const e = parseDate(end);
  const n = today instanceof Date ? today : parseDate(today);
  const total = Math.max(1, daysBetween(s, e));
  const elapsed = daysBetween(s, n);
  const remaining = Math.max(0, total - elapsed);
  const pct = Math.max(0, Math.min(1, elapsed / total));
  const beforeSprint = n < s;
  const afterSprint = n > e;

  return (
    <div className="sprint-timeline">
      <div className="sprint-rail">
        <div className="sprint-fill" style={{ width: `${pct * 100}%` }} />
        {!beforeSprint && !afterSprint && (
          <div className="sprint-today" style={{ left: `${pct * 100}%` }}>
            <span className="sprint-today-dot" />
            <span className="sprint-today-label">Today</span>
          </div>
        )}
      </div>
      <div className="sprint-row">
        <div className="sprint-end-block">
          <div className="sprint-end-label">Start</div>
          <div className="sprint-end-date">{fmt(s)}</div>
        </div>
        <div className="sprint-stats">
          <SprintStat label="Elapsed" value={`${Math.max(0, elapsed)}d`} />
          <SprintStat label="Remaining" value={`${remaining}d`} highlight={remaining < 14} />
          <SprintStat label="Total" value={`${total}d`} />
          <SprintStat label="Progress" value={`${(pct * 100).toFixed(0)}%`} />
        </div>
        <div className="sprint-end-block right">
          <div className="sprint-end-label">End</div>
          <div className="sprint-end-date">{fmt(e)}</div>
        </div>
      </div>
      {beforeSprint && <div className="sprint-note muted">Sprint hasn't started yet.</div>}
      {afterSprint && <div className="sprint-note warn">Sprint window has elapsed — run the 90-day review.</div>}
    </div>
  );
}

function SprintStat({ label, value, highlight }) {
  return (
    <div className={`sprint-stat ${highlight ? "warn" : ""}`}>
      <div className="sprint-stat-val">{value}</div>
      <div className="sprint-stat-label">{label}</div>
    </div>
  );
}

function parseDate(d) {
  if (d instanceof Date) return d;
  const dt = new Date(d);
  if (!isNaN(dt)) return dt;
  return new Date();
}
function daysBetween(a, b) {
  return Math.round((b - a) / 86400000);
}
function fmt(d) {
  return d.toISOString().slice(0, 10);
}

// Visual Phase 0 → 5 path with each phase as a node on a connected rail.

export default function PhaseInfographic({ phases = [], reviewCadence }) {
  if (phases.length === 0) {
    return <div className="muted">No learning path phases defined.</div>;
  }
  return (
    <div className="phase-info">
      <div className="phase-info-rail">
        {phases.map((p, i) => (
          <div className="phase-node" key={p.id || i}>
            <div className="phase-node-circle">
              <span>{i}</span>
            </div>
            {i < phases.length - 1 && <div className="phase-node-connector" />}
          </div>
        ))}
      </div>
      <div className="phase-info-cards">
        {phases.map((p, i) => (
          <article className="phase-info-card" key={p.id || i}>
            <header className="phase-info-card-head">
              <span className="phase-info-card-num">Phase {i}</span>
              <span className="phase-info-card-weeks">{p.duration_weeks ?? "?"}w</span>
            </header>
            <h4 className="phase-info-card-name">{p.name}</h4>
            <div className="phase-info-card-kcs">
              {(p.target_kcs || []).length} KC{(p.target_kcs || []).length === 1 ? "" : "s"}
            </div>
            {p.exit_criteria && (
              <p className="phase-info-card-exit">{p.exit_criteria}</p>
            )}
            {(p.target_kcs || []).length > 0 && (
              <div className="phase-info-card-pills">
                {p.target_kcs.map((kc) => (
                  <code key={kc} className="phase-kc-pill">{kc}</code>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
      {reviewCadence && (
        <div className="phase-cadence-note">
          <strong>Review cadence:</strong> {reviewCadence}
        </div>
      )}
    </div>
  );
}

// Visual OKR display — objective hero + KR rows with target-anchored bars.

export default function OKRInfographic({ okrs }) {
  if (!okrs?.objective && !(okrs?.key_results || []).length) {
    return <div className="muted">No OKRs declared yet.</div>;
  }
  return (
    <div className="okr-info">
      <div className="okr-objective">
        <div className="okr-objective-label">OBJECTIVE</div>
        <div className="okr-objective-text">{okrs.objective || "—"}</div>
      </div>
      <div className="okr-kr-list">
        {(okrs.key_results || []).map((kr, i) => (
          <div key={i} className="okr-kr">
            <div className="okr-kr-num">KR{i + 1}</div>
            <div className="okr-kr-body">
              <div className="okr-kr-text">{kr}</div>
              <div className="okr-kr-bar">
                <div className="okr-kr-bar-fill" style={{ width: "0%" }} />
                <div className="okr-kr-bar-target" style={{ left: "70%" }} title="Ambitious target = 0.7">
                  <span>0.7</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {okrs.review_cadence && (
        <div className="okr-cadence">
          <strong>Review cadence:</strong> {okrs.review_cadence}
        </div>
      )}
    </div>
  );
}

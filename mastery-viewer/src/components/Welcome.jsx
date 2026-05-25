export default function Welcome({ groups, onAddRoot, onNewProfile }) {
  const noRoots = groups.length === 0;
  const total = groups.reduce((n, g) => n + g.profiles.length, 0);

  return (
    <div className="welcome">
      <div className="welcome-hero">
        <span className="welcome-mark">◎</span>
        <h1>Mastery Profile Viewer</h1>
        <p className="lede">
          A landing page for every <strong>Mastery Profile</strong> folder you've
          generated from the <code>mastery-template/</code> scaffold. Browse the
          Overview, Knowledge Components, Learning Path, Sources, and the full
          file tree — all in one place.
        </p>
      </div>

      <div className="welcome-cards">
        <div className="welcome-card">
          <div className="welcome-card-num">{groups.length}</div>
          <div className="welcome-card-label">root{groups.length === 1 ? "" : "s"} configured</div>
        </div>
        <div className="welcome-card">
          <div className="welcome-card-num">{total}</div>
          <div className="welcome-card-label">profile{total === 1 ? "" : "s"} discovered</div>
        </div>
      </div>

      {noRoots ? (
        <div className="welcome-cta">
          <h3>Get started</h3>
          <p>
            Add a folder (a "root") that contains one or more <code>mastery-&lt;topic&gt;</code>
            sub-folders. Each sub-folder must include a <code>mastery-profile.yaml</code>.
          </p>
          <button className="btn-primary big" onClick={onAddRoot}>+ Add your first root</button>
        </div>
      ) : (
        <div className="welcome-cta">
          <h3>Pick a profile</h3>
          <p>
            Select a profile from the sidebar to inspect its Knowledge Components,
            Sources, Phases, OKRs, and full file tree.
          </p>
          <div className="welcome-actions">
            {groups.length > 0 && onNewProfile && (
              <button className="btn-primary" onClick={() => onNewProfile(groups[0].rootPath)}>
                ✨ Generate a new profile
              </button>
            )}
            <button className="btn-secondary" onClick={onAddRoot}>+ Add another root</button>
          </div>
        </div>
      )}

      <details className="welcome-details">
        <summary>What's in each profile?</summary>
        <ul>
          <li><strong>00-orientation/</strong> — topic identity, prerequisites, mastery definition</li>
          <li><strong>01-knowledge-components/</strong> — atomic KC files and the dependency graph</li>
          <li><strong>02-learning-path/</strong> — Phase 0 → 5 with exit criteria</li>
          <li><strong>03-mental-models/</strong> — the domain's 5–7 core frameworks</li>
          <li><strong>04-deliberate-practice/</strong> — drills, sessions, spaced-repetition schedule</li>
          <li><strong>05-measurement/</strong> — KPIs, mastery scorecard, retention tracking</li>
          <li><strong>06-okrs/</strong> — current 90-day OKR + review templates</li>
          <li><strong>07-transfer-tasks/</strong> — the novel-context mastery proof set</li>
          <li><strong>08-metacognition/</strong> — reflection prompts, calibration log, journal</li>
          <li><strong>09-resources/</strong> — books, papers, courses, docs, talks, datasets, repos, sources-manifest</li>
          <li><strong>10-current-state/</strong> — live Dreyfus level, KC vector, score log</li>
        </ul>
      </details>
    </div>
  );
}

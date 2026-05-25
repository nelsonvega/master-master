// The headline infographic — every section of the profile, visualised.
// Editorial layout: numbered sections, custom decorations, connection maps.

import Donut from "./visuals/Donut.jsx";
import DreyfusLadder from "./visuals/DreyfusLadder.jsx";
import SprintTimeline from "./visuals/SprintTimeline.jsx";
import ScorecardBars from "./visuals/ScorecardBars.jsx";
import KCGrid from "./visuals/KCGrid.jsx";
import KCGraph from "./visuals/KCGraph.jsx";
import PhaseInfographic from "./visuals/PhaseInfographic.jsx";
import SourceInfographic from "./visuals/SourceInfographic.jsx";
import SourceConnectionMap from "./visuals/SourceConnectionMap.jsx";
import OKRInfographic from "./visuals/OKRInfographic.jsx";
import SectionHeader from "./visuals/SectionHeader.jsx";
import HeroDecoration from "./visuals/HeroDecoration.jsx";

const SECTION_ACCENTS = {
  stage:    "#fbbf24",
  sprint:   "#7dd3fc",
  score:    "#38bdf8",
  kcs:      "#7dd3fc",
  graph:    "#a78bfa",
  path:     "#4ade80",
  okrs:     "#38bdf8",
  sources:  "#fbbf24",
  connect:  "#a78bfa",
  files:    "#94a3b8",
};

export default function MasteryInfographic({
  root, name, profile, manifest, sources,
  onOpenFiles, onRegenerate, onEditSources,
}) {
  const topic    = profile?.topic?.name || name;
  const domain   = profile?.topic?.domain || "";
  const dreyfus  = profile?.current_state?.dreyfus_level || "Novice";
  const overall  = profile?.current_state?.overall_mastery_score ?? 0;
  const kcs      = profile?.knowledge_components || [];
  const vector   = profile?.current_state?.kc_mastery_vector || {};
  const required = profile?.mastery_definition?.required_kcs || [];
  const phases   = profile?.learning_path?.phases || [];
  const okrs     = profile?.okrs || {};
  const definition = profile?.mastery_definition || {};
  const sourceItems = sources?.sources || [];

  const dims = profile?.current_state?.scorecard || {};
  const scoreCard = {
    kc:    dims.kc ?? deriveKCScore(kcs, vector, required, definition),
    ret:   dims.retention ?? 0,
    app:   dims.application ?? 0,
    trans: dims.transfer ?? 0,
    meta:  dims.metacognitive ?? 0,
  };

  return (
    <div className="infographic">
      {/* ============ HERO ============ */}
      <section className="info-hero">
        <HeroDecoration />
        <div className="info-hero-content">
          <div className="info-hero-left">
            <div className="info-hero-eyebrow">
              <span className="hero-pip" />
              {domain || "Mastery Profile"}
            </div>
            <h1 className="info-hero-title">{topic}</h1>
            <div className="info-hero-underline">
              <svg width="120" height="6" viewBox="0 0 120 6">
                <path d="M 0 3 Q 30 0, 60 3 T 120 3" fill="none" stroke="var(--accent-strong)" strokeWidth="2" />
              </svg>
            </div>
            <div className="info-hero-meta">
              <code className="info-hero-path">{root} / {name}</code>
            </div>
            {definition?.required_kcs && (
              <p className="info-hero-blurb">
                Mastery declared when{" "}
                <strong>{required.length || "all"}</strong> required KC{required.length === 1 ? "" : "s"}{" "}
                reach <strong>{(definition.minimum_mastery_probability ?? 0.85).toFixed(2)}</strong>{" "}
                probability with <strong>{(definition.retention_threshold_30day ?? 0.80) * 100}%</strong> retention at 30 days,
                {" "}plus {definition.application_task_count ?? 3} application and {definition.transfer_task_count ?? 5} transfer tasks.
              </p>
            )}
            <div className="info-hero-stats">
              <HeroStat label="Hours/week" value={manifest?.hours_per_week ?? "—"} />
              <HeroStat label="Target days" value={manifest?.target_days ?? "—"} />
              <HeroStat label="To proficiency" value={manifest?.estimated_hours_to_proficiency ? `${manifest.estimated_hours_to_proficiency}h` : "—"} />
              <HeroStat label="To mastery" value={manifest?.estimated_hours_to_mastery ? `${manifest.estimated_hours_to_mastery}h` : "—"} />
            </div>
            {(onRegenerate || onEditSources) && (
              <div className="info-hero-actions">
                {onEditSources && (
                  <button className="btn-secondary action-btn" onClick={onEditSources}
                          title="Replace 09-resources/sources-manifest.yaml — safe, doesn't touch markdown">
                    📚 Edit sources
                  </button>
                )}
                {onRegenerate && (
                  <button className="btn-secondary action-btn action-danger" onClick={onRegenerate}
                          title="Re-run the generator on this folder (destructive)">
                    ⚡ Upgrade profile
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="info-hero-right">
            <Donut
              value={overall}
              max={1} size={210} stroke={18}
              label="Overall Mastery Score"
              sublabel={overall >= 0.85 ? "✓ master tier" : overall >= 0.75 ? "proficient" : overall >= 0.6 ? "competent" : overall >= 0.4 ? "advanced beginner" : "novice"}
            />
          </div>
        </div>
      </section>

      {/* ============ DREYFUS ============ */}
      <Section number={1} accent={SECTION_ACCENTS.stage}
               title="Skill stage"
               subtitle="Where this profile sits on the Dreyfus skill-acquisition model. Past stages are green, the current stage glows, the future fades.">
        <DreyfusLadder current={dreyfus} />
      </Section>

      {/* ============ SPRINT ============ */}
      <Section number={2} accent={SECTION_ACCENTS.sprint}
               title="Sprint window"
               subtitle="Time-boxed accountability — when this profile's current OKR cycle starts and ends.">
        <SprintTimeline start={manifest?.sprint_start} end={manifest?.sprint_end} />
      </Section>

      {/* ============ SCORECARD ============ */}
      <Section number={3} accent={SECTION_ACCENTS.score}
               title="Mastery scorecard"
               subtitle="Five dimensions, weighted; the overall is the headline of the profile.">
        <ScorecardBars scores={scoreCard} overall={overall} />
      </Section>

      {/* ============ KCS — CARDS ============ */}
      <Section number={4} accent={SECTION_ACCENTS.kcs}
               title="Knowledge Components"
               subtitle={`The ${kcs.length || "(none declared yet)"} atomic units of mastery. Each one tracked independently.`}>
        <KCGrid kcs={kcs} vector={vector} required={required} />
      </Section>

      {/* ============ KCS — GRAPH ============ */}
      {kcs.length > 0 && (
        <Section number={5} accent={SECTION_ACCENTS.graph}
                 title="KC dependency graph"
                 subtitle="Knowledge components linked by prerequisite. Each layer requires the previous. Hover a node to spotlight its connections.">
          <KCGraph kcs={kcs} vector={vector} required={required} />
        </Section>
      )}

      {/* ============ PHASES ============ */}
      <Section number={6} accent={SECTION_ACCENTS.path}
               title="Learning path"
               subtitle="Phase 0 → 5 progression from Orientation to Transfer.">
        <PhaseInfographic phases={phases} reviewCadence={profile?.learning_path?.review_cadence} />
      </Section>

      {/* ============ OKRS ============ */}
      <Section number={7} accent={SECTION_ACCENTS.okrs}
               title="Current OKRs"
               subtitle="One Objective. Up to 5 Key Results. 90-day horizon.">
        <OKRInfographic okrs={okrs} />
      </Section>

      {/* ============ SOURCE OVERVIEW ============ */}
      <Section number={8} accent={SECTION_ACCENTS.sources}
               title="Sources"
               subtitle="Every input that feeds this mastery — books, papers, courses, docs, talks, datasets, repos, people, communities.">
        <SourceInfographic sources={sources} profile={profile} />
      </Section>

      {/* ============ SOURCE → KC CONNECTION MAP ============ */}
      {sourceItems.length > 0 && kcs.length > 0 && (
        <Section number={9} accent={SECTION_ACCENTS.connect}
                 title="Source ↔ KC map"
                 subtitle="Which source covers which KC. Red dot = a KC with no source coverage — a gap to close per Part 5A. Hover any node to highlight its links.">
          <SourceConnectionMap sources={sourceItems} kcs={kcs} vector={vector} />
        </Section>
      )}

      {/* ============ PROVENANCE + FILE ACCESS ============ */}
      <Section number={10} accent={SECTION_ACCENTS.files}
               title="Provenance & files"
               subtitle="How this profile was generated, and access to the raw underlying files.">
        <div className="provenance-row">
          <div className="provenance-card">
            <h4>Generation manifest</h4>
            <div className="provenance-grid">
              <KV label="Generated at" value={manifest?.generated_at} />
              <KV label="Template source" value={manifest?.template_source} />
              <KV label="Defaults source" value={manifest?.defaults_source} />
              <KV label="Sources seeded from" value={manifest?.sources_seeded_from || "—"} />
              <KV label="Files substituted" value={manifest?.files_substituted} />
              <KV label="Goal" value={manifest?.ultimate_goal || "—"} />
              <KV label="Prior knowledge" value={manifest?.prior_knowledge || "—"} />
            </div>
          </div>
          <div className="provenance-files">
            <h4>Raw files</h4>
            <p className="muted">The infographic above is computed from these files on disk. Open the file browser to inspect or edit any of them.</p>
            <button className="btn-primary" onClick={onOpenFiles}>📂 Open file browser</button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({ number, title, subtitle, accent, children }) {
  return (
    <section className="info-section">
      <SectionHeader number={number} title={title} subtitle={subtitle} accent={accent} />
      <div className="info-section-body">{children}</div>
    </section>
  );
}

function HeroStat({ label, value }) {
  return (
    <div className="info-hero-stat">
      <div className="info-hero-stat-val">{value}</div>
      <div className="info-hero-stat-lbl">{label}</div>
    </div>
  );
}

function KV({ label, value }) {
  const v = value == null || value === "" ? "—" : String(value);
  return (
    <div className="kv kv-tight">
      <div className="kv-label">{label}</div>
      <div className="kv-value">{v}</div>
    </div>
  );
}

function deriveKCScore(kcs, vector, required, def) {
  if (!kcs.length) return 0;
  const reqSet = new Set(required);
  const target = def?.minimum_mastery_probability ?? 0.85;
  const list = required.length ? kcs.filter(k => reqSet.has(k.id)) : kcs;
  if (!list.length) return 0;
  const sum = list.reduce((acc, k) => {
    const v = vector[k.id];
    return acc + (v != null ? Math.min(1, v / target) : 0);
  }, 0);
  return sum / list.length;
}

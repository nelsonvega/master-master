// Visual stepper of the 5 Dreyfus stages. Highlights the current level.

const STAGES = [
  { id: "Novice",            label: "Novice",             blurb: "Rule-following, no context" },
  { id: "AdvancedBeginner",  label: "Adv. Beginner",      blurb: "Pattern recognition begins" },
  { id: "Competent",         label: "Competent",          blurb: "Deliberate planning" },
  { id: "Proficient",        label: "Proficient",         blurb: "Holistic perception" },
  { id: "Expert",            label: "Expert",             blurb: "Fluid, intuitive" },
];

export default function DreyfusLadder({ current }) {
  const idx = STAGES.findIndex(s => s.id === current);
  return (
    <div className="dreyfus-ladder">
      {STAGES.map((s, i) => {
        const state =
          i < idx ? "past" :
          i === idx ? "current" :
          "future";
        return (
          <div key={s.id} className={`dreyfus-stage dreyfus-${state}`}>
            <div className="dreyfus-dot">{i + 1}</div>
            <div className="dreyfus-info">
              <div className="dreyfus-label">{s.label}</div>
              <div className="dreyfus-blurb">{s.blurb}</div>
            </div>
            {i < STAGES.length - 1 && <div className={`dreyfus-connector ${state}`} />}
          </div>
        );
      })}
    </div>
  );
}

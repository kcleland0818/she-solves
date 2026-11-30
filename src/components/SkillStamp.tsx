interface SkillStampProps {
  label: string;
}

// High-contrast celebratory chip shown when the learner masters a skill.
// It stays static so its text never fades through a low-contrast state.
const SkillStamp = ({ label }: SkillStampProps) => (
  <div
    role="status"
    aria-live="polite"
    className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-primary/40 bg-card px-4 py-1.5 text-sm font-semibold text-card-foreground"
  >
    <span aria-hidden="true">✨</span>
    <span>
      Skill unlocked: <span className="font-bold">{label}</span>
    </span>
  </div>
);

export default SkillStamp;

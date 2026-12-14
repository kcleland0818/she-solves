import { Button } from "@/components/ui/button";
import MayaSpeech from "./MayaSpeech";
import SkillStamp from "./SkillStamp";
import { getPracticeRounds } from "@/lib/progress";

type ReplayScene = "scene1" | "scene2" | "scene3";

interface CompletionScreenProps {
  onRestart: () => void;
  onReplayScene?: (scene: ReplayScene) => void;
  onPractice?: () => void;
}

const skills: { emoji: string; title: string; desc: string; scene: ReplayScene }[] = [
  { emoji: "🍹", title: "Ratios", desc: "You can compare amounts and scale them up while keeping the same proportion.", scene: "scene1" },
  { emoji: "📊", title: "Percentages", desc: "You know how to find what percent a part is of a whole: (part ÷ whole) × 100.", scene: "scene2" },
  { emoji: "🏷️", title: "Discounts", desc: "You can calculate sale prices using percentages — real-world math!", scene: "scene3" },
];

const CompletionScreen = ({ onRestart, onReplayScene, onPractice }: CompletionScreenProps) => (
  <section aria-label="Shop completion" className="flex flex-col items-center gap-3 max-w-lg mx-auto text-center">
    <div className="text-5xl" aria-hidden="true">🎉🍓🏆✨🎉</div>
    <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">You Did It!</h2>

    <MayaSpeech text="I'm SO proud of you! You just learned some seriously cool math. Here's what you crushed today:" />

    <div className="flex flex-wrap justify-center gap-2">
      {skills.map((s) => (
        <SkillStamp key={s.title} label={s.title} />
      ))}
    </div>

    <div className="w-full space-y-2" role="list" aria-label="Skills you learned">
      {skills.map((item) => (
        <div key={item.title} role="listitem" className="bg-card border border-primary/20 rounded-xl p-4 text-left flex flex-wrap gap-3 items-start">
          <span className="text-2xl shrink-0" aria-hidden="true">{item.emoji}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm">{item.title}</h3>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </div>
          {onReplayScene && (
            <Button
              size="sm"
              variant="ghost"
              className="shrink-0 text-xs min-h-[44px] h-auto px-2"
              onClick={() => onReplayScene(item.scene)}
              aria-label={`Revisit ${item.title} scene`}
            >
              Revisit <span aria-hidden="true">↻</span>
            </Button>
          )}
        </div>
      ))}
    </div>

    <p className="text-muted-foreground text-sm">
      Remember: math is just a tool to figure cool things out. You've got this!
    </p>

    {onPractice && (
      <div className="flex flex-col items-center gap-1">
        <Button onClick={onPractice} className="min-h-11">Practice Ratios <span aria-hidden="true">🔁</span></Button>
        {getPracticeRounds("smoothie-shop") > 0 && (
          <p className="text-xs text-muted-foreground">You've solved {getPracticeRounds("smoothie-shop")} practice orders so far — keep it up!</p>
        )}
      </div>
    )}
    <Button onClick={onRestart} variant="outline" className="hover-scale">
      Back to Town <span aria-hidden="true">🗺️</span>
    </Button>
  </section>
);

export default CompletionScreen;

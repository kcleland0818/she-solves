import { useEffect, useRef } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "./RowanSpeech";
import SkillStamp from "./SkillStamp";
import { getPracticeRounds } from "@/lib/progress";
export default function InfusionCompletion({ onRestart, onPractice }: { onRestart: () => void; onPractice?: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const rounds = getPracticeRounds("infusion");
  return <section aria-label="Infusion Lab completion" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 text-center">
    <div aria-hidden="true" className="text-5xl">🌿🧪✨</div>
    <h2 ref={heading} tabIndex={-1} className="text-3xl font-extrabold text-foreground focus:outline-none">The recipe is recovered!</h2>
    <RowanSpeech text="You found missing recipe amounts by undoing steps. Taking away reverses adding. Halving reverses doubling. In a longer recipe, the last step is the first to undo. You connected those actions to algebra. The Harvest Benches are now open on the garden map!" />
    <SkillStamp label="Recipe Reverser" />
    <div className="w-full rounded-2xl border border-border bg-card p-4 text-left text-card-foreground"><h3 className="mb-2 font-bold">Think back with Rowan</h3><p className="text-sm">Which undo tool felt easiest to understand? How did the recipe card help you choose where to start?</p><p className="mt-3 text-sm">You can use these skills to recover an ingredient amount when a recipe note goes missing. You do not need to guess.</p></div>
    <div className="flex flex-wrap justify-center gap-2">{onPractice && <Button onClick={onPractice}><RotateCcw aria-hidden="true" />Practice with fresh recipes</Button>}<Button variant="outline" onClick={onRestart}>Back to the garden map <ArrowRight aria-hidden="true" /></Button></div>
    {rounds > 0 && <p className="text-sm text-muted-foreground">Practice recipes recovered: {rounds}</p>}
  </section>;
}

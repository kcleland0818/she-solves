import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PotionReverser from "./templates/PotionReverser";
import { generateUndoRecipe } from "@/content/generators/undoRecipes";
import { getPracticeRounds, markPracticeRound } from "@/lib/progress";
const rollSeed = () => Math.floor(Math.random() * 2 ** 31);
export default function InfusionPractice({ onExitPractice }: { onExitPractice: () => void }) {
  const [seed, setSeed] = useState(rollSeed);
  const [rounds, setRounds] = useState(() => getPracticeRounds("infusion"));
  const recipe = useMemo(() => generateUndoRecipe(seed), [seed]);
  const fresh = () => setSeed(n => n + 1);
  return <section aria-label="Infusion recipe practice mode" className="mx-auto flex w-full max-w-2xl flex-col gap-3">
    <div className="rounded-2xl border border-border bg-card p-4 text-center text-sm text-card-foreground"><strong>Gentle practice:</strong> fresh recipes, small amounts, no timer, and as many tries as you need.<p className="mt-2">Practice recipes recovered: {rounds}</p></div>
    <PotionReverser key={seed} heading="Practice: Recover the Recipe" intro="The starting amount is missing. Look at the recipe card, then undo the last step first. Every completed recipe is a chance to strengthen your skills." recipes={[recipe]} skillLabel="I can recover a missing amount" nextLabel="Try another recipe" onSolved={() => { markPracticeRound("infusion"); setRounds(getPracticeRounds("infusion")); }} onComplete={fresh} />
    <div className="flex flex-wrap justify-center gap-2"><Button variant="outline" onClick={fresh}><Shuffle aria-hidden="true" />New recipe</Button><Button variant="ghost" onClick={onExitPractice}>Back to wrap-up</Button></div>
  </section>;
}

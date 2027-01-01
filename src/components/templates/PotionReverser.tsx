import { useEffect, useRef, useState } from "react";
import { ArrowRight, Lightbulb, Pipette, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "@/components/RowanSpeech";
import SkillStamp from "@/components/SkillStamp";
import { useMotionReduced } from "@/hooks/use-motion-reduced";
import { applyRecipeStep, inverseStep, recipeEnd, sameStep, stepLabel, type UndoRecipe, type RecipeStep } from "@/content/generators/undoRecipes";

export function PotionVial({ value, label, animate = false }: { value: number; label: string; animate?: boolean }) {
  return <div className="flex flex-col items-center gap-2">
    <p className="text-sm font-bold text-card-foreground">{label}</p>
    <div className="w-36 max-w-full rounded-b-[2.5rem] rounded-t-xl border-4 border-primary/60 bg-primary/10 p-4 shadow-inner">
      <div aria-hidden="true" className="mx-auto mb-2 h-2 w-12 rounded-full bg-primary/60" />
      <div key={value} aria-hidden="true" className={`grid min-h-32 grid-cols-2 content-end justify-items-center gap-2 ${animate ? "infusion-drops" : ""}`}>
        {Array.from({ length: value }, (_, i) => <span key={i} className="h-5 w-5 rounded-full rounded-tr-sm border border-primary bg-primary" />)}
      </div>
    </div>
    <p className="text-lg font-extrabold text-card-foreground" aria-live="polite">{value} {value === 1 ? "drop" : "drops"}</p>
    <span className="sr-only">{label}: {value} countable drops of moonflower nectar.</span>
  </div>;
}

export interface PotionLesson {
  heading: string; intro: string; recipes: UndoRecipe[]; discovery?: boolean; skillLabel: string; nextLabel: string;
}
const PotionReverser = ({ heading, intro, recipes, discovery = false, skillLabel, nextLabel, onComplete, onSolved }: PotionLesson & { onComplete: () => void; onSolved?: () => void }) => {
  const [round, setRound] = useState(0);
  const recipe = recipes[round];
  const [value, setValue] = useState(discovery ? recipe.start : recipeEnd(recipe));
  const [started, setStarted] = useState(!discovery);
  const [undone, setUndone] = useState(0);
  const [choice, setChoice] = useState<RecipeStep | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; text: string } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const reduced = useMotionReduced();
  const solved = undone === recipe.steps.length;
  const lastRound = round === recipes.length - 1;
  const targetIndex = recipe.steps.length - 1 - undone;
  const expected = !solved ? inverseStep(recipe.steps[targetIndex]) : null;
  const addAmount = recipe.steps.find(s => s.kind === "add")?.amount ?? 2;
  const tools: RecipeStep[] = [{ kind: "subtract", amount: addAmount }, { kind: "add", amount: addAmount }, { kind: "halve", amount: 2 }, { kind: "double", amount: 2 }];
  const startingDrops = `${recipe.start} ${recipe.start === 1 ? "drop" : "drops"}`;
  const undoPrompt = discovery
    ? `Now the vial has ${value} ${value === 1 ? "drop" : "drops"}. Which tool reverses that step and brings it back to ${startingDrops}?`
    : intro;

  useEffect(() => { headingRef.current?.focus(); }, [round]);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setBusy(false), 350);
    return () => window.clearTimeout(timer);
  }, [busy]);
  useEffect(() => { if (solved && !busy) nextRef.current?.focus(); }, [solved, busy]);
  const show = (title: string, text: string, focus = true) => {
    setFeedback({ title, text });
    if (focus) requestAnimationFrame(() => { feedbackRef.current?.focus({ preventScroll: true }); feedbackRef.current?.scrollIntoView({ block: "nearest" }); });
  };
  const pour = (next: number) => { setValue(next); if (!reduced) setBusy(true); };
  const reset = () => {
    setValue(discovery ? recipe.start : recipeEnd(recipe)); setStarted(!discovery); setUndone(0); setChoice(null); setBusy(false);
    show("A fresh start", "The vial and recipe are ready again. Take one step at a time.");
  };
  const check = () => {
    if (!choice) { show("Choose a pipette tool", "Tap a tool below the recipe card, then check your undo step."); return; }
    if (!expected || !sameStep(choice, expected)) {
      const effect = choice.kind === "double"
        ? "Doubling would make the amount twice as large."
        : choice.kind === "halve"
          ? "Halving would split the amount into two equal parts and keep one part."
          : choice.kind === "add"
            ? `Adding ${choice.amount} ${choice.amount === 1 ? "drop" : "drops"} would increase the amount by ${choice.amount}.`
            : `Taking out ${choice.amount} ${choice.amount === 1 ? "drop" : "drops"} would decrease the amount by ${choice.amount}.`;
      const target = recipe.steps[targetIndex];
      show("Let’s try another undo", `${effect} The highlighted recipe step is “${stepLabel(target)}”. ${recipe.steps.length > 1 ? "Reverse this step before moving to the step above it. " : ""}Choose a tool that reverses this change, rather than making a different change.`); return;
    }
    const result = applyRecipeStep(value, choice);
    pour(result); setUndone(n => n + 1); setChoice(null);
    const done = undone + 1 === recipe.steps.length;
    const recipeStep = recipe.steps[targetIndex];
    const explanation = recipeStep.kind === "double"
      ? `You undid doubling by halving the drops. Half of ${value} is ${result}.`
      : recipeStep.kind === "halve"
        ? `You undid halving by doubling the drops. Double ${value} is ${result}.`
        : recipeStep.kind === "add"
          ? `You undid adding ${recipeStep.amount} ${recipeStep.amount === 1 ? "drop" : "drops"} by taking the same amount away. ${value} drops became ${result} ${result === 1 ? "drop" : "drops"}.`
          : `You undid taking out ${recipeStep.amount} ${recipeStep.amount === 1 ? "drop" : "drops"} by adding the same amount back. ${value} drops became ${result} ${result === 1 ? "drop" : "drops"}.`;
    show(done ? "You found the starting amount!" : "That step is undone!", `${explanation} ${done ? `You are back at the starting amount of ${result} ${result === 1 ? "drop" : "drops"}. Well done!` : "Now undo the next highlighted step above it."}`, !done);
    if (done && lastRound) onSolved?.();
  };
  const next = () => {
    if (lastRound) { onComplete(); return; }
    const nextRecipe = recipes[round + 1];
    setRound(n => n + 1); setValue(discovery ? nextRecipe.start : recipeEnd(nextRecipe)); setStarted(!discovery); setUndone(0); setChoice(null); setBusy(false); setFeedback(null);
  };
  return <section aria-label={heading} className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-24">
    <div className="text-center"><h2 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold text-foreground focus:outline-none [overflow-wrap:anywhere]">{heading}</h2><p className="mt-1 text-sm text-muted-foreground">Recipe {round + 1} of {recipes.length}. No rush.</p></div>
    <RowanSpeech text={discovery && started && !solved ? undoPrompt : discovery && solved ? `You reversed the recipe and brought the vial back to ${startingDrops}.` : intro} />
    <div className="grid gap-4 rounded-3xl border-2 border-primary/30 bg-card p-4 text-card-foreground sm:grid-cols-2">
      <PotionVial value={value} label={!started ? "Starting vial" : solved ? "Starting amount recovered" : "Vial after the recipe"} animate={!reduced && busy} />
      <div className="min-w-0"><h3 className="mb-3 font-extrabold">Rowan’s recipe card</h3><p className="mb-2 text-sm">{discovery ? `Start with ${recipe.start} drops.` : "Starting amount: unknown."}</p>
        <ol className="space-y-2">{recipe.steps.map((step, i) => <li key={i} aria-current={started && i === targetIndex ? "step" : undefined} className={`rounded-xl border-2 p-3 text-sm ${started && i === targetIndex ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-secondary-foreground"}`}>
          <strong>Step {i + 1}: {stepLabel(step)}</strong><p className="mt-1 text-xs">{started && i > targetIndex ? "✓ Undone" : started && i === targetIndex ? "↶ Undo this step next" : "↓ Recipe step"}</p>
        </li>)}</ol>
        {discovery && !solved && <p className="mt-3 text-sm font-bold">Goal: bring the vial back to {startingDrops}.</p>}
        <p className="mt-3 text-sm">{solved ? "You are back at the start." : started ? recipe.steps.length > 1 ? "Work upwards from the last recipe step." : "Now pick the tool that reverses this step." : "First, do this step to see what changes."}</p>
      </div>
    </div>
    {!solved && (!started ? <div className="flex justify-center"><Button onClick={() => { pour(recipeEnd(recipe)); setStarted(true); show("Recipe applied", discovery ? `The vial changed from ${startingDrops} to ${recipeEnd(recipe)} drops. Pick a tool to bring it back to ${startingDrops}, then press Check undo step.` : "The recipe changed the drops. Now choose the tool that reverses the highlighted step."); }} disabled={busy}>{recipe.steps.length === 1 ? `Do Step 1: ${stepLabel(recipe.steps[0])}` : "Do the recipe steps"} <Pipette aria-hidden="true" /></Button></div> : <>
      <fieldset className="rounded-2xl border border-border bg-card p-3"><legend className="px-2 font-bold text-foreground">Choose an undo pipette</legend><p className="mb-3 text-center text-sm text-muted-foreground">{discovery ? `Pick the tool that brings the vial back to ${startingDrops}, then press Check undo step.` : "Choose a tool, then press Check undo step."}</p><div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">{tools.map(tool => <Button key={tool.kind} variant="outline" className="h-full w-full aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-primary-foreground" aria-pressed={choice ? sameStep(choice, tool) : false} disabled={busy} onClick={() => setChoice(tool)}><Undo2 aria-hidden="true" />{stepLabel(tool)}</Button>)}</div></fieldset>
      <div className="flex flex-wrap justify-center gap-2"><Button disabled={busy} onClick={check}>Check undo step</Button><Button variant="outline" disabled={busy} onClick={() => show("Rowan’s hint", `Adding is reversed by taking away the same amount. Doubling is reversed by halving. ${recipe.steps.length > 1 ? "Look at the highlighted step, not the first step on the card." : "Look at the highlighted step and choose its opposite action."}`)}><Lightbulb aria-hidden="true" />Hint</Button><Button variant="ghost" disabled={busy} onClick={reset}>Start over</Button></div>
    </>)}
    {feedback && <div ref={feedbackRef} tabIndex={-1} role="region" aria-labelledby="potion-feedback-title" className="scroll-mb-24 rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"><h3 id="potion-feedback-title" className="mb-2 text-center font-bold text-foreground">{feedback.title}</h3><RowanSpeech text={feedback.text} /></div>}
    {solved && <div className="flex flex-col items-center gap-3 rounded-2xl border border-primary/30 bg-card p-4 text-center"><SkillStamp label={lastRound ? skillLabel : "I can undo added drops"} /><Button ref={nextRef} disabled={busy} onClick={next}>{lastRound ? nextLabel : "Try doubling and halving"}<ArrowRight aria-hidden="true" /></Button></div>}
  </section>;
};
export default PotionReverser;

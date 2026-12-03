import { useEffect, useRef, useState } from "react";
import { ArrowRight, Lightbulb, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "@/components/RowanSpeech";
import SkillStamp from "@/components/SkillStamp";
import { WeightDots } from "./ApothecaryScale";

export interface EquationPuzzle {
  heading: string;
  intro: string;
  known: number;
  total: number;
  ingredient: string;
  skillLabel: string;
  nextLabel?: string;
}

interface Props extends EquationPuzzle {
  onComplete: () => void;
}

export const equationIsCorrect = (tiles: string[], known: number, total: number) => {
  const equation = tiles.join("").replace(/\s/g, "").toLowerCase();
  return [
    `x+${known}=${total}`,
    `${known}+x=${total}`,
    `${total}=x+${known}`,
    `${total}=${known}+x`,
  ].includes(equation);
};

const EquationTiles = ({ heading, intro, known, total, ingredient, skillLabel, nextLabel = "Finish lesson →", onComplete }: Props) => {
  const tiles = ["x", "+", String(known), "=", String(total), "−", String(known + 1)];
  const [answer, setAnswer] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(intro);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (solved) nextRef.current?.focus();
  }, [solved]);

  const check = () => {
    if (equationIsCorrect(answer, known, total)) {
      const unknown = total - known;
      setFeedback(`You connected the picture to symbols! x + ${known} = ${total} records the balanced pans. Removing ${known} from both sides leaves x = ${unknown}, so the jar weighs ${unknown}. You built an equation and found the unknown.`);
      setSolved(true);
    } else {
      setFeedback("Let’s read one pan at a time. Start with what is on the left pan, use the equals tile between the pans, then show the right pan’s amount. Undo a tile and try again — there is no penalty.");
    }
  };

  const hint = () => {
    setFeedback("The mystery jar is called x. The + tile joins amounts on the same pan. The = tile means ‘the same as’ and belongs between the two pans.");
  };

  const addTile = (tile: string) => {
    const newIndex = answer.length;
    setAnswer((current) => [...current, tile]);
    window.requestAnimationFrame(() => document.getElementById(`equation-answer-${newIndex}`)?.focus());
  };

  const removeTile = (index: number, tile: string) => {
    setAnswer((current) => current.filter((_, i) => i !== index));
    window.requestAnimationFrame(() => document.getElementById(`equation-bank-${tile}`)?.focus());
  };

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-label={heading}>
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-foreground">{heading}</h2>
        <p className="mt-1 text-sm text-muted-foreground">From a balanced picture to an equation</p>
      </div>
      <RowanSpeech text={feedback} />

      <div className="rounded-3xl border-2 border-border bg-card p-4 text-card-foreground shadow-md">
        <h3 className="mb-4 text-center text-sm font-bold">What the balanced pans show</h3>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          <div className="rounded-2xl border-2 border-primary/40 bg-background p-3 text-center">
            <p className="mb-3 text-xs font-bold text-muted-foreground">LEFT PAN</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex min-h-20 min-w-16 flex-col items-center justify-center rounded-xl bg-primary px-3 py-2 text-primary-foreground">
                <span className="text-2xl" aria-hidden="true">🏺</span>
                <span className="text-xl font-extrabold">x</span>
                <span className="text-[11px]">mystery jar</span>
              </div>
              <span className="text-xl font-bold" aria-hidden="true">+</span>
              <div className="flex min-h-20 min-w-16 flex-col items-center justify-center gap-1 rounded-xl bg-secondary px-3 py-2 text-secondary-foreground">
                <span className="text-xl font-extrabold">{known}</span>
                <WeightDots value={known} />
                <span className="text-[11px]">weights</span>
              </div>
            </div>
          </div>
          <div className="text-center" aria-label="equals">
            <span className="block text-3xl font-extrabold" aria-hidden="true">=</span>
            <span className="text-[10px] font-bold text-muted-foreground">BALANCED</span>
          </div>
          <div className="rounded-2xl border-2 border-border bg-background p-3 text-center">
            <p className="mb-3 text-xs font-bold text-muted-foreground">RIGHT PAN</p>
            <div className="mx-auto flex min-h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl bg-secondary px-3 py-2 text-secondary-foreground">
              <span className="text-xl font-extrabold">{total}</span>
              <WeightDots value={total} />
              <span className="text-[11px]">weights</span>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm">The jar of {ingredient} and {known} weights balance {total} weights.</p>
      </div>

      {!solved ? (
        <>
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="text-center text-sm font-bold text-card-foreground">Your equation</h3>
            <p className="mb-3 text-center text-xs text-muted-foreground">Tap tiles below in reading order. Tap a tile in your equation to send it back.</p>
            <ol aria-label="Your equation tiles" className="flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-background p-2">
              {answer.length === 0 ? (
                <li className="px-3 text-sm text-muted-foreground">Your tiles will appear here</li>
              ) : answer.map((tile, index) => (
                <li key={`${tile}-${index}`}>
                  <Button
                    id={`equation-answer-${index}`}
                    type="button"
                    variant={tile === "x" ? "default" : "secondary"}
                    className="min-h-11 min-w-11 px-4 text-lg font-extrabold"
                    aria-label={`Remove ${tile} tile from position ${index + 1}`}
                    onClick={() => removeTile(index, tile)}
                  >{tile}</Button>
                </li>
              ))}
            </ol>
            <div className="mt-3 flex justify-center gap-2">
              <Button type="button" variant="ghost" className="min-h-11" disabled={answer.length === 0} onClick={() => setAnswer((current) => current.slice(0, -1))}><Undo2 aria-hidden="true" />Undo tile</Button>
              <Button type="button" variant="ghost" className="min-h-11" disabled={answer.length === 0} onClick={() => setAnswer([])}>Clear</Button>
            </div>
          </div>

          <div role="group" aria-label="Equation tile bank" className="flex flex-wrap justify-center gap-2 rounded-2xl border border-border bg-background p-3">
            {tiles.filter((tile) => !answer.includes(tile)).map((tile) => (
              <Button
                id={`equation-bank-${tile}`}
                key={tile}
                type="button"
                variant={tile === "x" ? "default" : "outline"}
                className="min-h-12 min-w-12 px-4 text-xl font-extrabold"
                aria-label={`Add ${tile} tile`}
                onClick={() => addTile(tile)}
              >{tile}</Button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" className="min-h-11" disabled={answer.length !== 5} onClick={check}>Check equation</Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={hint}><Lightbulb aria-hidden="true" />Hint</Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-card p-4 text-center">
          <div className="rounded-xl bg-background px-5 py-3 text-2xl font-extrabold text-foreground" aria-label={`x plus ${known} equals ${total}; x equals ${total - known}`}>
            x + {known} = {total} <span className="mx-2 text-muted-foreground">→</span> x = {total - known}
          </div>
          <SkillStamp label={skillLabel} />
          <p className="text-sm text-card-foreground">The letter x is just a name for the mystery jar. You already understood the important part: both sides are equal.</p>
          <Button ref={nextRef} type="button" className="min-h-11" onClick={onComplete}>{nextLabel}<ArrowRight aria-hidden="true" /></Button>
        </div>
      )}
    </section>
  );
};

export default EquationTiles;

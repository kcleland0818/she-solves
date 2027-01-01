import { useEffect, useRef, useState } from "react";
import { ArrowRight, Lightbulb, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "@/components/RowanSpeech";
import SkillStamp from "@/components/SkillStamp";
import { WeightDots } from "./ApothecaryScale";
import { PotionVial } from "./PotionReverser";

export interface EquationPuzzle {
  heading: string;
  intro: string;
  known: number;
  total: number;
  ingredient: string;
  skillLabel: string;
  nextLabel?: string;
  undoMode?: "add" | "double";
}

interface Props extends EquationPuzzle {
  onComplete: () => void;
}

export const equationHasTwoSides = (tiles: string[]) => {
  const equals = tiles.indexOf("=");
  if (equals <= 0 || equals === tiles.length - 1 || tiles.lastIndexOf("=") !== equals) return false;
  const isExpression = (side: string[]) => side.length % 2 === 1 && side.every((tile, index) =>
    index % 2 === 0 ? /^(x|\d+)$/.test(tile) : tile === "+" || tile === "−" || tile === "÷"
  );
  return isExpression(tiles.slice(0, equals)) && isExpression(tiles.slice(equals + 1));
};

export const equationIsCorrect = (tiles: string[], known: number, total: number) => {
  if (!equationHasTwoSides(tiles)) return false;
  const equation = tiles.join("").replace(/\s/g, "").toLowerCase();
  return [
    `x+${known}=${total}`,
    `${known}+x=${total}`,
    `${total}=x+${known}`,
    `${total}=${known}+x`,
  ].includes(equation);
};

export const undoEquationIsCorrect = (tiles: string[], known: number, total: number, mode: "add" | "double") => {
  if (!equationHasTwoSides(tiles)) return false;
  const expression = `${total}${mode === "add" ? "−" : "÷"}${known}`;
  return [expression + "=x", "x=" + expression].includes(tiles.join(""));
};

export const diagnoseUndoEquation = (tiles: string[], known: number, total: number, mode: "add" | "double") => {
  const equals = tiles.indexOf("=");
  const sides = [tiles.slice(0, equals), tiles.slice(equals + 1)];
  const expression = sides.find(side => side.join("") !== "x") ?? [];
  if (!sides.some(side => side.join("") === "x")) {
    const originalRecipe = mode === "add" && equationIsCorrect(tiles, known, total);
    return { kind: originalRecipe ? "original-recipe" : "x-placement", text: originalRecipe
      ? `You wrote the recipe equation. It shows adding ${known} drops, not undoing the addition. Start with the finished ${total} drops and show the opposite action. Put x alone on the other side of the equals sign.`
      : "Your equation does not have x alone on either side of the equals sign. x names the starting amount. Keep x alone on one side and put the finished amount with its undo calculation on the other." };
  }
  if (expression.length === 1) return { kind: "missing-calculation", text: `You put ${expression[0]} opposite x, but the undo calculation is missing. Show how to work backwards from the finished ${total} drops using a number, an operation, and another number.` };
  if (expression[0] !== String(total)) return { kind: "starting-amount", text: `Your calculation starts with ${expression[0]}. The finished vial has ${total} drops. Start with that finished amount when working backwards through the recipe.` };
  const operation = expression[1];
  const expected = mode === "add" ? "−" : "÷";
  if (operation !== expected) {
    const amount = Number(expression[2]);
    const effect = operation === "+" ? `adds ${amount} more drops, making ${total + amount}` : operation === "−" ? `takes away ${amount} drops, leaving ${total - amount}` : `divides the drops into ${amount} equal groups`;
    return { kind: "wrong-operation", text: `Your calculation ${expression.join(" ")} ${effect}. ${mode === "add" ? `The recipe already added ${known} drops. ${operation === "+" ? "Adding more" : "Dividing"} does not undo that addition. To reverse it, take away the same number of drops that were added.` : `The recipe doubled the starting amount. ${operation === "+" ? "Adding drops" : "Taking away drops"} does not undo doubling. To reverse it, split the finished amount into two equal groups.`} Change the operation tile and try again.` };
  }
  if (expression[2] !== String(known)) return { kind: "wrong-amount", text: `You chose the correct undo operation, but used ${expression[2]}. ${mode === "add" ? `The recipe added ${known} drops. Take away that same amount.` : "Doubling makes two equal groups. Divide by the number of groups."} Change the number after the operation and try again.` };
  return { kind: "extra-tiles", text: "Your undo calculation has extra tiles. Keep just the finished amount, one undo operation, and the number needed to undo the recipe on one side. Keep x alone on the other." };
};

const EquationTiles = ({ heading, intro, known, total, ingredient, skillLabel, undoMode, nextLabel = "Finish lesson →", onComplete }: Props) => {
  const [tiles] = useState(() => undoMode ? scrambleUndoTiles(known, total, undoMode) : scrambleEquationTiles(known, total));
  const [answer, setAnswer] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "hint" | "check"; text: string } | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    if (solved) nextRef.current?.focus();
  }, [solved]);

  const showFeedback = (kind: "hint" | "check", text: string, focusFeedback = true) => {
    setFeedback({ kind, text });
    if (!focusFeedback) return;
    window.requestAnimationFrame(() => {
      feedbackRef.current?.focus({ preventScroll: true });
      feedbackRef.current?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    });
  };

  const check = () => {
    if (!equationHasTwoSides(answer)) {
      showFeedback("check", "An equation needs one equals sign with an amount on each side. Each side can be x, a number, or amounts joined by an operation. Check that neither side is empty and that each operation has an amount before and after it.");
      return;
    }
    if (undoMode ? undoEquationIsCorrect(answer, known, total, undoMode) : equationIsCorrect(answer, known, total)) {
      const unknown = undoMode === "double" ? total / known : total - known;
      showFeedback("check", undoMode ? `You undid ${undoMode === "add" ? `adding ${known} drops by subtracting ${known}` : `doubling by dividing by ${known}`}. ${total} ${undoMode === "add" ? "minus" : "divided by"} ${known} equals ${unknown}. The starting vial held ${unknown} ${unknown === 1 ? "drop" : "drops"}. Your equation is correct. Well done!` : `You connected the picture to symbols! x + ${known} = ${total} records the balanced pans. Removing ${known} from both sides leaves x = ${unknown}, so the jar weighs ${unknown}. You built an equation and found the unknown.`, false);
      setSolved(true);
    } else {
      showFeedback("check", undoMode ? diagnoseUndoEquation(answer, known, total, undoMode).text : "Your equation has two sides. Now compare each side with a pan in the picture. Keep the jar and the weights sharing a pan together, and check the amount on the other pan. Undo a tile and try again. There is no penalty.");
    }
  };

  const hint = () => {
    showFeedback("hint", undoMode ? "x stands for the starting amount. Undo adding with subtraction, or undo doubling by dividing into two equal groups. Put one equals sign between the expression and x." : "The mystery jar is called x. The + tile joins amounts on the same pan. The = tile means ‘the same as’ and belongs between the two pans.");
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
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-24" aria-label={heading}>
      <div className="min-w-0 max-w-full text-center">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold text-foreground focus:outline-none [overflow-wrap:anywhere]">{heading}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{undoMode ? "From a recipe to an undo equation" : "From a balanced picture to an equation"}</p>
      </div>
      <RowanSpeech text={intro} />

      {undoMode ? <div className="rounded-3xl border-2 border-primary/30 bg-card p-4 text-center text-card-foreground shadow-md">
        <h3 className="mb-3 font-bold">The finished recipe</h3>
        <p className="mb-3">{undoMode === "add" ? `The apprentice added ${known} drops.` : "The apprentice doubled the drops."} The starting amount is unknown.</p>
        <PotionVial value={total} label="Finished vial" />
        <p className="mt-3 text-xl font-extrabold" aria-label={undoMode === "add" ? `x plus ${known} equals ${total}` : `2 times x equals ${total}`}>{undoMode === "add" ? `x + ${known} = ${total}` : `2x = ${total}`}</p>
        <p className="mt-2 text-sm">{undoMode === "add" ? "This equation shows addition in the recipe. Your equation below should use subtraction to undo it." : "This equation shows doubling in the recipe. Your equation below should use division by 2 to undo it."}</p>
      </div> : <div className="rounded-3xl border-2 border-border bg-card p-4 text-card-foreground shadow-md">
        <h3 className="mb-4 text-center text-sm font-bold">What the balanced pans show</h3>
        <div className="grid grid-cols-1 items-center gap-4 min-[400px]:grid-cols-[1fr_auto_1fr] min-[400px]:gap-2 sm:gap-4">
          <div className="min-w-0 rounded-2xl border-2 border-primary/40 bg-background p-3 text-center">
            <p className="mb-3 text-xs font-bold text-muted-foreground">LEFT PAN</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex min-h-20 min-w-16 flex-col items-center justify-center rounded-xl bg-primary px-3 py-2 text-primary-foreground">
                <span className="text-2xl" aria-hidden="true">🏺</span>
                <span className="text-[11px]">mystery jar</span>
              </div>
              <div className="flex min-h-20 min-w-16 flex-col items-center justify-center gap-1 rounded-xl bg-secondary px-3 py-2 text-secondary-foreground">
                <span className="text-xl font-extrabold">{known}</span>
                <WeightDots value={known} />
                <span className="text-[11px]">weights</span>
              </div>
            </div>
          </div>
          <div className="text-center">
            <span className="block text-3xl" aria-hidden="true">⚖️</span>
            <span className="text-[10px] font-bold text-muted-foreground">BALANCED</span>
          </div>
          <div className="min-w-0 rounded-2xl border-2 border-border bg-background p-3 text-center">
            <p className="mb-3 text-xs font-bold text-muted-foreground">RIGHT PAN</p>
            <div className="mx-auto flex min-h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl bg-secondary px-3 py-2 text-secondary-foreground">
              <span className="text-xl font-extrabold">{total}</span>
              <WeightDots value={total} />
              <span className="text-[11px]">weights</span>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm">The jar of {ingredient} and {known} weights balance {total} weights.</p>
      </div>}

      {!solved ? (
        <>
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="text-center text-sm font-bold text-card-foreground">{undoMode ? "Your undo equation" : "Your equation"}</h3>
            {undoMode && <p className="mt-2 mb-3 text-center text-sm text-card-foreground">Put the finished amount and its undo calculation on one side of =. Put x alone on the other side. Either side can come first. Then press Check equation.</p>}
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
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Button type="button" variant="ghost" className="h-auto min-h-11 max-w-full whitespace-normal px-4 py-2" disabled={answer.length === 0} onClick={() => setAnswer((current) => current.slice(0, -1))}><Undo2 aria-hidden="true" />Undo tile</Button>
              <Button type="button" variant="ghost" className="h-auto min-h-11 max-w-full whitespace-normal px-4 py-2" disabled={answer.length === 0} onClick={() => setAnswer([])}>Clear</Button>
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
            <Button type="button" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={check}>Check equation</Button>
            <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={hint}><Lightbulb aria-hidden="true" />Hint</Button>
          </div>
        </>
      ) : null}

      {feedback && (
        <div ref={feedbackRef} tabIndex={-1} role="region" aria-labelledby="equation-feedback-heading" className="scroll-mb-24 rounded-lg outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background">
          <h3 id="equation-feedback-heading" className="mb-2 flex items-center justify-center gap-2 text-base font-bold text-foreground">
            {feedback.kind === "hint" && <Lightbulb className="h-5 w-5" aria-hidden="true" />}
            {feedback.kind === "hint" ? "Rowan’s hint" : solved ? "Your equation matches!" : "Let’s check your equation"}
          </h3>
          <RowanSpeech key={feedback.text} text={feedback.text} />
        </div>
      )}

      {solved && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-card p-4 text-center">
          {undoMode ? <PotionVial value={undoMode === "double" ? total / known : total - known} label="Starting amount recovered" /> : <div className="rounded-xl bg-background px-5 py-3 text-2xl font-extrabold text-foreground" aria-label={`x plus ${known} equals ${total}; x equals ${total - known}`}>
            x + {known} = {total} <span className="mx-2 text-muted-foreground">→</span> x = {total - known}
          </div>}
          <SkillStamp label={skillLabel} />
          <p className="text-sm text-card-foreground">{undoMode ? "The letter x names the starting amount. Your undo equation helped find it." : "The letter x is just a name for the mystery jar. You already understood the important part: both sides are equal."}</p>
          <Button ref={nextRef} type="button" className="h-auto min-h-11 max-w-full whitespace-normal px-4 py-2 [overflow-wrap:anywhere]" onClick={onComplete}>{nextLabel}<ArrowRight aria-hidden="true" /></Button>
        </div>
      )}
    </section>
  );
};

export default EquationTiles;

export function scrambleEquationTiles(known: number, total: number, random = Math.random) {
  const tiles = ["x", "+", String(known), "=", String(total), "−", String(known + 1)];
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  // Even a chance shuffle must not present the answer in reading order.
  const relevant = tiles.filter((tile) => tile !== "−" && tile !== String(known + 1));
  if (equationIsCorrect(relevant, known, total)) {
    const equals = tiles.indexOf("=");
    [tiles[0], tiles[equals]] = [tiles[equals], tiles[0]];
  }
  return tiles;
}

export function scrambleUndoTiles(known: number, total: number, mode: "add" | "double", random = Math.random) {
  const tiles = ["x", String(known), "=", String(total), "−", "÷", "+"];
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  const relevant = tiles.filter(tile => !["+", mode === "add" ? "÷" : "−"].includes(tile));
  if (undoEquationIsCorrect(relevant, known, total, mode)) {
    const equals = tiles.indexOf("=");
    [tiles[0], tiles[equals]] = [tiles[equals], tiles[0]];
  }
  return tiles;
}

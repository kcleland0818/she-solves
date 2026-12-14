import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { ArrowRight, Lightbulb, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "@/components/RowanSpeech";
import SkillStamp from "@/components/SkillStamp";

export interface BalancePuzzle {
  heading: string;
  intro: string;
  success: string;
  skillLabel: string;
  target: number;
  weights: number[];
  ingredient?: string;
  ingredientEmoji?: string;
  nextLabel?: string;
}

interface Props extends BalancePuzzle {
  mode: "known" | "mystery";
  onComplete: () => void;
  onSolved?: () => void;
}

export const sumWeights = (weights: number[]) => weights.reduce((sum, value) => sum + value, 0);

export const balanceState = (left: number, right: number): "left" | "right" | "level" =>
  left === right ? "level" : left > right ? "left" : "right";

/** Numerals always accompany these dots; the dots make the amount visible at a glance. */
export const WeightDots = ({ value, className = "" }: { value: number; className?: string }) => (
  <span
    aria-hidden="true"
    className={`grid ${value <= 6 ? "grid-cols-3" : "grid-cols-5"} gap-0.5 ${className}`}
  >
    {Array.from({ length: value }, (_, i) => (
      <span key={i} className="h-1.5 w-1.5 rounded-full bg-current" />
    ))}
  </span>
);

const WeightChip = ({
  id,
  value,
  placed,
  onAdd,
  onRemove,
  disabled = false,
}: {
  id: string;
  value: number;
  placed: boolean;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
}) => {
  const action = () => (placed ? onRemove(id) : onAdd(id));
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!placed && (event.key === "ArrowRight" || event.key === "ArrowUp")) {
      event.preventDefault();
      onAdd(id);
    }
    if (placed && (event.key === "ArrowLeft" || event.key === "ArrowDown")) {
      event.preventDefault();
      onRemove(id);
    }
  };
  const label = placed
    ? `Remove ${value} weight from right pan`
    : `Add ${value} weight to right pan`;
  return (
    <Button
      id={`apothecary-${id}-${placed ? "placed" : "tray"}`}
      type="button"
      variant="secondary"
      draggable={!disabled}
      disabled={disabled}
      aria-label={`${label}. ${value} dots.`}
      title={`${label}. You can also drag it or use the arrow keys.`}
      onClick={action}
      onKeyDown={onKeyDown}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/apothecary-weight", id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className={`flex flex-col rounded-lg text-apothecary-leaf-foreground disabled:opacity-100 focus-visible:ring-inset focus-visible:ring-offset-0 ${placed ? "h-16 w-16 shrink-0 border-0 bg-transparent p-0 shadow-none hover:bg-transparent" : "h-auto min-h-16 min-w-16 border-2 border-apothecary-leaf-foreground bg-apothecary-leaf px-3 py-2 shadow-sm hover:bg-apothecary-leaf"}`}
    >
      <span className={`flex flex-col items-center justify-center gap-1 ${placed ? "h-[52px] w-[50px] rounded-lg border-2 border-apothecary-leaf-foreground bg-apothecary-leaf" : ""}`}>
        <span className="text-xl font-extrabold" aria-hidden="true">{value}</span>
        <WeightDots value={value} />
      </span>
      <span className="sr-only">{placed ? "On pan" : "In tray"}</span>
    </Button>
  );
};

const SvgWeight = ({ x, y, value, width = 48 }: { x: number; y: number; value: number; width?: number }) => (
  <g transform={`translate(${x - width / 2} ${y})`}>
    <rect width={width} height="52" rx="9" fill="hsl(var(--apothecary-leaf))" stroke="hsl(var(--apothecary-leaf-foreground))" strokeWidth="2" />
    <text x={width / 2} y="23" textAnchor="middle" fontSize="21" fontWeight="800" fill="hsl(var(--apothecary-leaf-foreground))">{value}</text>
    <g fill="hsl(var(--apothecary-leaf-foreground))" aria-hidden="true">
      {Array.from({ length: value }, (_, index) => {
        const columns = value <= 4 ? 2 : 3;
        const column = index % columns;
        const row = Math.floor(index / columns);
        return <circle key={index} cx={width / 2 + (column - (columns - 1) / 2) * 9} cy={34 + row * 9} r="2.4" />;
      })}
    </g>
  </g>
);

const MysteryJarSvg = ({ x, y, emoji = "🌿" }: { x: number; y: number; emoji?: string }) => (
  <g transform={`translate(${x - 35} ${y})`}>
    <path d="M18 4 H52 V17 C62 25 66 40 63 65 Q35 78 7 65 C4 40 8 25 18 17 Z" fill="hsl(var(--apothecary-petal))" stroke="hsl(var(--apothecary-petal-foreground))" strokeWidth="3" />
    <rect x="15" y="4" width="40" height="11" rx="4" fill="hsl(var(--secondary))" stroke="hsl(var(--foreground))" strokeWidth="3" />
    <text x="35" y="38" textAnchor="middle" fontSize="22" aria-hidden="true">{emoji}</text>
    <text x="35" y="62" textAnchor="middle" fontSize="24" fontWeight="900" fill="hsl(var(--apothecary-petal-foreground))">?</text>
  </g>
);

const ApothecaryScale = ({
  mode,
  heading,
  intro,
  success,
  skillLabel,
  target,
  weights,
  ingredient = "dried herbs",
  ingredientEmoji = "🌿",
  nextLabel = "Continue →",
  onComplete,
  onSolved,
}: Props) => {
  const bank = useMemo(() => weights.map((value, index) => ({ id: `weight-${index}`, value })), [weights]);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "hint" | "check" | "reset"; text: string } | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const placed = bank.filter((weight) => placedIds.includes(weight.id));
  const right = sumWeights(placed.map((weight) => weight.value));
  const state = balanceState(target, right);
  const stateText = state === "level"
    ? "The pans are level. Both sides have the same weight."
    : state === "left"
      ? "The left pan is lower. It has more weight."
      : "The right pan is lower. It has more weight.";
  const angle = Math.max(-7, Math.min(7, (right - target) * 1.5));
  const panOffset = 95 * Math.sin(angle * Math.PI / 180);
  const weightRows = Math.max(1, Math.ceil(placed.length / 2));

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    if (solved) nextRef.current?.focus();
  }, [solved]);

  useEffect(() => {
    if (!feedback || solved) return;
    feedbackRef.current?.focus({ preventScroll: true });
    feedbackRef.current?.scrollIntoView?.({ behavior: "auto", block: "nearest" });
  }, [feedback, solved]);

  const addWeight = (id: string) => {
    if (solved || placedIds.includes(id)) return;
    setPlacedIds((current) => [...current, id]);
    window.requestAnimationFrame(() => document.getElementById(`apothecary-${id}-placed`)?.focus());
  };
  const removeWeight = (id: string) => {
    if (solved || !placedIds.includes(id)) return;
    setPlacedIds((current) => current.filter((placedId) => placedId !== id));
    window.requestAnimationFrame(() => document.getElementById(`apothecary-${id}-tray`)?.focus());
  };
  const dropOnPan = (event: DragEvent<SVGGElement>) => {
    event.preventDefault();
    addWeight(event.dataTransfer.getData("text/apothecary-weight"));
  };
  const dropOnTray = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    removeWeight(event.dataTransfer.getData("text/apothecary-weight"));
  };

  const checkBalance = () => {
    if (state !== "level") {
      setFeedback({ kind: "check", text: state === "left"
        ? "The left pan is lower, so it is heavier. Add a weight to the right pan. Try a small change, then check again."
        : "The right pan is lower, so it is heavier. Remove a weight from the right pan. Try a small change, then check again." });
      return;
    }
    const combination = placed.map((weight) => weight.value).join(" + ");
    const discovery = mode === "mystery"
      ? ` The jar balances ${combination}, so the jar of ${ingredient} weighs ${target}.`
      : ` ${combination} = ${target}. Equal means both sides have the same amount.`;
    setFeedback({ kind: "check", text: `Beautiful balancing!${discovery} ${success}` });
    setSolved(true);
    onSolved?.();
  };

  const showHint = () => {
    setFeedback({ kind: "hint", text: state === "level"
      ? "The beam is level. That means the amounts match. Check the balance when you are ready."
      : state === "left"
        ? "Compare the pans, not the numerals alone. The lower pan is heavier. Which pan needs a little more weight?"
        : "Compare the pans, not the numerals alone. The lower pan is heavier. Which pan needs a little less weight?" });
  };

  const reset = () => {
    setPlacedIds([]);
    setFeedback({ kind: "reset", text: "Fresh start. Add one weight to the right pan and watch what happens. There is no hurry." });
  };

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-24" aria-label={heading}>
      <div className="min-w-0 max-w-full text-center">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold text-foreground focus:outline-none [overflow-wrap:anywhere]">{heading}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "mystery" ? "Discover the unknown amount" : "Explore what equal means"}
        </p>
      </div>
      <RowanSpeech text={intro} />

      <div className="overflow-hidden rounded-3xl border-2 border-border bg-card p-3 text-card-foreground shadow-md sm:p-5">
        <div className="mb-2 flex items-center justify-center gap-2 text-center text-sm font-semibold">
          <span aria-hidden="true">⚖️</span>
          <span>{mode === "mystery" ? `Mystery jar: ${ingredient}` : "Make both pans weigh the same"}</span>
        </div>
        <svg viewBox="0 0 360 340" className="mx-auto block w-full max-w-md" role="group" aria-label={`Balance scale. Left pan ${mode === "mystery" ? `mystery jar of ${ingredient}` : `${target} weight`}. Right pan ${right} weight. ${stateText}`}>
          <title>Two-pan apothecary balance</title>
          <path d="M150 315 H210 L198 300 H162 Z" fill="hsl(var(--apothecary-brass))" stroke="hsl(var(--foreground))" strokeWidth="3" />
          <path d="M174 300 L170 62 H190 L186 300 Z" fill="hsl(var(--apothecary-brass))" stroke="hsl(var(--foreground))" strokeWidth="3" />
          <circle cx="180" cy="50" r="10" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" strokeWidth="3" />
          <g
            className="motion-safe:transition-transform motion-safe:duration-300"
            style={{ transform: `rotate(${angle}deg)`, transformOrigin: "180px 50px" }}
          >
            <path d="M85 50 H275" stroke="hsl(var(--foreground))" strokeWidth="7" strokeLinecap="round" />
            <circle cx="85" cy="50" r="4" fill="hsl(var(--primary))" />
            <circle cx="275" cy="50" r="4" fill="hsl(var(--primary))" />
          </g>
            <g aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-300" style={{ transform: `translateY(${-panOffset}px)` }}>
              <path d="M85 50 L15 270 M85 50 L155 270" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2" />
              <path d="M15 270 Q85 310 155 270 Z" fill="hsl(var(--apothecary-brass))" stroke="hsl(var(--foreground))" strokeWidth="3" />
              {mode === "mystery" ? <MysteryJarSvg x={85} y={194} emoji={ingredientEmoji} /> : <SvgWeight x={85} y={218} value={target} width={50} />}
            </g>

            <g
              onDragOver={(event) => event.preventDefault()}
              onDrop={dropOnPan}
              className="motion-safe:transition-transform motion-safe:duration-300"
              style={{ transform: `translateY(${panOffset}px)` }}
            >
              <path aria-hidden="true" d="M275 50 L205 270 M275 50 L345 270" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2" />
              <path aria-hidden="true" d="M205 270 Q275 310 345 270 Z" fill="hsl(var(--apothecary-brass))" stroke="hsl(var(--foreground))" strokeWidth="3" />
              <foreignObject x="211" y={276 - weightRows * 64} width="128" height={weightRows * 64}>
                <div role="group" aria-label="Weights on the right pan" className="flex h-full flex-wrap content-end justify-center">
                  {placed.map((weight) => (
                    <WeightChip key={weight.id} {...weight} placed disabled={solved} onAdd={addWeight} onRemove={removeWeight} />
                  ))}
                </div>
              </foreignObject>
            </g>
          <text x="85" y="326" textAnchor="middle" fontSize="14" fontWeight="700" fill="hsl(var(--card-foreground))">Left pan</text>
          <text x="275" y="326" textAnchor="middle" fontSize="14" fontWeight="700" fill="hsl(var(--card-foreground))">Right pan: {right}</text>
        </svg>
        <p className="mt-1 text-center text-sm font-semibold" role="status" aria-live="polite">
          Left: {mode === "mystery" ? "mystery jar" : target}. Right: {right}. {stateText}
        </p>
      </div>

      {!solved ? (
        <>
          <div
            className="rounded-2xl border-2 border-apothecary-leaf-foreground/40 bg-apothecary-leaf p-3 text-apothecary-leaf-foreground"
            onDragOver={(event) => event.preventDefault()}
            onDrop={dropOnTray}
          >
            <h3 className="mb-1 text-center text-sm font-bold"><span aria-hidden="true">🌿 </span>Weight tray</h3>
            <p id="weight-instructions" className="mb-3 text-center text-xs">
              Tap a weight to add it. Tap a weight on the pan to remove it. You can also drag weights or use the arrow keys.
            </p>
            <div role="group" aria-label="Available weights" aria-describedby="weight-instructions" className="flex min-h-16 flex-wrap items-center justify-center gap-2">
              {bank.filter((weight) => !placedIds.includes(weight.id)).map((weight) => (
                <WeightChip key={weight.id} {...weight} placed={false} onAdd={addWeight} onRemove={removeWeight} />
              ))}
              {placedIds.length === bank.length && <p className="text-sm">All weights are on the right pan.</p>}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={checkBalance}>Check the balance</Button>
            <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={showHint}><Lightbulb aria-hidden="true" />Hint</Button>
            <Button type="button" variant="ghost" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={reset}><RotateCcw aria-hidden="true" />Start over</Button>
          </div>
        </>
      ) : null}

      {feedback && (
        <div ref={feedbackRef} tabIndex={-1} role="region" aria-labelledby="scale-feedback-heading" className="scroll-mb-24 rounded-lg outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background">
          <h3 id="scale-feedback-heading" className="mb-2 flex items-center justify-center gap-2 text-base font-bold text-foreground">
            {feedback.kind === "hint" && <Lightbulb className="h-5 w-5" aria-hidden="true" />}
            {feedback.kind === "hint" ? "Rowan’s hint" : feedback.kind === "reset" ? "A fresh start" : solved ? "The pans match!" : "Not balanced yet — try again"}
          </h3>
          <RowanSpeech key={feedback.text} text={feedback.text} />
        </div>
      )}

      {solved && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-card p-4">
          <SkillStamp label={skillLabel} />
          <p className="text-center text-sm text-card-foreground">
            You did it by making both sides equal — no guessing or memorizing needed.
          </p>
          <Button ref={nextRef} type="button" className="h-auto min-h-11 max-w-full whitespace-normal px-4 py-2 [overflow-wrap:anywhere]" onClick={onComplete}>
            {nextLabel}<ArrowRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
};

export default ApothecaryScale;

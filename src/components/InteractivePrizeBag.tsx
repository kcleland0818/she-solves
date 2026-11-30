import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import type { Bag, PrizeColor } from "@/content/generators/probability";
import { drawPrizeToken } from "@/lib/prizeBag";
import { useMotionReduced } from "@/hooks/use-motion-reduced";
import { cn } from "@/lib/utils";

export interface DrawableBag extends Bag {
  prizeName: string;
  otherName?: string;
  prizeColor?: PrizeColor;
  otherColor?: PrizeColor;
}

/** idle → reaching (bag wobbles) → revealing (token rises out) → idle */
type Phase = "idle" | "reaching" | "revealing";

const REACH_MS = 620;
const REVEAL_MS = 840;

/** Eight outward directions for the prize sparkle burst. */
const SPARKLES = [
  { x: -34, y: -26, delay: 0 },
  { x: 0, y: -40, delay: 60 },
  { x: 34, y: -26, delay: 30 },
  { x: -42, y: 2, delay: 90 },
  { x: 42, y: 2, delay: 45 },
  { x: -26, y: 30, delay: 75 },
  { x: 0, y: 38, delay: 15 },
  { x: 26, y: 30, delay: 105 },
];

const COLOR_CLASSES: Record<PrizeColor, string> = {
  gold: "bg-arcade-gold",
  red: "bg-arcade-red",
  blue: "bg-arcade-blue",
  green: "bg-arcade-green",
};

const Token = ({ prize, color, className, style }: { prize: boolean; color?: PrizeColor; className?: string; style?: CSSProperties }) => (
  <span
    aria-hidden="true"
    style={style}
    className={cn(
      "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
      prize ? "border-arcade-deep bg-arcade-gold text-arcade-deep" : "border-border bg-background text-foreground",
      color && [COLOR_CLASSES[color], "border-foreground"],
      className,
    )}
  >
    {color ? <span className="flex h-4 w-4 items-center justify-center rounded-full bg-card text-xs text-card-foreground">{prize ? "★" : "○"}</span> : prize ? "★" : "○"}
  </span>
);

const BagArt = ({ phase }: { phase: Phase }) => {
  const reaching = phase === "reaching";
  return (
    <svg viewBox="0 0 120 140" aria-hidden="true" className={cn("!h-full !w-full", reaching ? "bag-shake" : "bag-bob")}>
      <path d="M40 18 Q60 5 80 18 L72 40 Q99 60 106 94 Q112 130 60 132 Q8 130 14 94 Q21 60 48 40 Z" fill="hsl(var(--arcade-deep))" stroke="hsl(var(--foreground))" strokeWidth="2" />
      <ellipse cx="60" cy="19" rx="21" ry="7" fill="hsl(var(--arcade-deep))" stroke="hsl(var(--foreground))" strokeWidth="2" />
      <ellipse cx="60" cy="19" rx="14" ry="4" fill="hsl(var(--background))" opacity="0.35" />
      <path d="M39 39 Q60 47 81 39" fill="none" stroke="hsl(var(--arcade-gold))" strokeWidth="5" className={reaching ? "rim-flash" : undefined} />
      <path d="M60 60 L66 78 L85 78 L70 90 L76 108 L60 97 L44 108 L50 90 L35 78 L54 78 Z" fill="hsl(var(--arcade-gold))" className={reaching ? "star-pulse" : undefined} />
    </svg>
  );
};

const InteractivePrizeBag = ({ bag }: { bag: DrawableBag }) => {
  const reduced = useMotionReduced();
  const [draws, setDraws] = useState<{ count: number; prizes: number; recent: boolean[] }>({ count: 0, prizes: 0, recent: [] });
  const [phase, setPhase] = useState<Phase>("idle");
  const [pending, setPending] = useState<boolean | null>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const draw = () => {
    const prize = drawPrizeToken(bag);
    setDraws((previous) => ({ count: previous.count + 1, prizes: previous.prizes + Number(prize), recent: [...previous.recent.slice(-4), prize] }));
    clearTimers();
    // Reduced motion: the result is announced and shown straight away.
    if (reduced) {
      setPhase("idle");
      setPending(null);
      return;
    }
    setPending(prize);
    setPhase("reaching");
    timers.current.push(window.setTimeout(() => setPhase("revealing"), REACH_MS));
    timers.current.push(window.setTimeout(() => { setPhase("idle"); setPending(null); }, REACH_MS + REVEAL_MS));
  };

  const latest = draws.recent[draws.recent.length - 1];

  return (
    <div className="flex min-w-0 flex-col items-center gap-3" role="group" aria-label={`${bag.label} token draws`} aria-busy={phase !== "idle"}>
      <p className="text-sm font-semibold text-card-foreground">{bag.label}</p>
      <div className="relative pb-6">
        <Button
          variant="ghost"
          onClick={draw}
          aria-label={`Draw a token from ${bag.label}`}
          className="relative h-32 w-28 p-0 hover:bg-accent focus-visible:ring-2 motion-safe:transition-transform motion-safe:active:scale-95"
        >
          <BagArt phase={phase} />
        </Button>
        {phase === "reaching" && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[11px] font-bold text-card-foreground motion-safe:animate-fade-in">
            Reaching in…
          </span>
        )}
        {phase === "revealing" && pending !== null && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
            <div className="relative mt-1 h-9 w-9">
              {pending && <span className="prize-halo absolute -inset-2 rounded-full bg-arcade-gold/40" />}
              {pending && (
                <span className="absolute left-1/2 top-1/2 h-0 w-0">
                  {SPARKLES.map((s, i) => (
                    <span
                      key={i}
                      className="sparkle-out absolute h-2 w-2 rounded-full bg-arcade-gold"
                      style={{ left: -4, top: -4, "--sx": `${s.x}px`, "--sy": `${s.y}px`, animationDelay: `${s.delay}ms` } as CSSProperties}
                    />
                  ))}
                </span>
              )}
              <Token prize={pending} color={pending ? bag.prizeColor : bag.otherColor} className="token-rise !h-9 !w-9 !text-base" />
            </div>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-muted-foreground">{bag.prizes} of {bag.total} are {bag.prizeName}</p>
      {(bag.prizeColor || bag.otherColor) && <p className="text-center text-xs text-card-foreground">★ {bag.prizeName} · ○ {bag.otherName ?? "plain tokens"}</p>}
      <div className="flex min-h-24 max-w-44 content-start flex-wrap justify-center gap-1" role="img" aria-label={`Bag contents: ${bag.prizes} ${bag.prizeName}, ${bag.total - bag.prizes} ${bag.otherName ?? "plain tokens"}`}>
        {Array.from({ length: bag.total }, (_, i) => {
          const isPrize = i < bag.prizes;
          const highlight = phase === "revealing" && pending === isPrize;
          return (
            <Token
              key={i}
              prize={isPrize}
              color={isPrize ? bag.prizeColor : bag.otherColor}
              className={highlight ? "token-pop" : undefined}
              style={highlight ? { animationDelay: `${(i % 6) * 60}ms` } : undefined}
            />
          );
        })}
      </div>
      <Button variant="outline" className="min-h-11 w-full whitespace-normal px-2 motion-safe:transition-transform motion-safe:active:scale-95" onClick={draw} aria-label={`Pick from ${bag.label}`}>Pick a token</Button>
      <div className="flex min-h-28 w-full flex-col items-center gap-2" role="status" aria-live="polite" aria-atomic="true">
        {latest !== undefined ? (
          <>
            <div key={draws.count} className="flex items-center gap-2 motion-safe:animate-fade-in"><Token prize={latest} color={latest ? bag.prizeColor : bag.otherColor} /><span className="text-sm text-card-foreground">{bag.prizeColor || bag.otherColor ? `Drawn: ${latest ? bag.prizeName : bag.otherName ?? "plain tokens"}` : latest ? "Prize token!" : "Non-prize token"}</span></div>
            <p className="text-center text-xs text-muted-foreground">Draw {draws.count} · Returned to bag</p>
            <p className="text-center text-xs text-card-foreground">{draws.prizes} prizes in {draws.count} draws</p>
          </>
        ) : <p className="text-xs text-muted-foreground">No tokens drawn yet</p>}
      </div>
    </div>
  );
};

export default InteractivePrizeBag;

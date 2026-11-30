import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Bag } from "@/content/generators/probability";
import { drawPrizeToken } from "@/lib/prizeBag";
import { cn } from "@/lib/utils";

export interface DrawableBag extends Bag {
  prizeName: string;
  otherName?: string;
}

const Token = ({ prize }: { prize: boolean }) => (
  <span aria-hidden="true" className={cn("inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
    prize ? "border-arcade-deep bg-arcade-gold text-arcade-deep" : "border-border bg-background text-foreground")}>
    {prize ? "★" : "○"}
  </span>
);

const InteractivePrizeBag = ({ bag }: { bag: DrawableBag }) => {
  const [draws, setDraws] = useState<{ count: number; prizes: number; recent: boolean[] }>({ count: 0, prizes: 0, recent: [] });
  const draw = () => {
    const prize = drawPrizeToken(bag);
    setDraws((previous) => ({ count: previous.count + 1, prizes: previous.prizes + Number(prize), recent: [...previous.recent.slice(-4), prize] }));
  };
  const latest = draws.recent[draws.recent.length - 1];
  return (
    <div className="flex min-w-0 flex-col items-center gap-3" role="group" aria-label={`${bag.label} token draws`}>
      <p className="text-sm font-semibold text-card-foreground">{bag.label}</p>
      <Button variant="ghost" onClick={draw} aria-label={`Draw a token from ${bag.label}`} className="relative h-32 w-28 p-0 hover:bg-accent focus-visible:ring-2">
        <svg viewBox="0 0 120 140" aria-hidden="true" className="!h-full !w-full">
          <path d="M40 18 Q60 5 80 18 L72 40 Q99 60 106 94 Q112 130 60 132 Q8 130 14 94 Q21 60 48 40 Z" fill="hsl(var(--arcade-deep))" stroke="hsl(var(--foreground))" strokeWidth="2" />
          <path d="M39 39 Q60 47 81 39" fill="none" stroke="hsl(var(--arcade-gold))" strokeWidth="5" />
          <path d="M60 60 L66 78 L85 78 L70 90 L76 108 L60 97 L44 108 L50 90 L35 78 L54 78 Z" fill="hsl(var(--arcade-gold))" />
        </svg>
      </Button>
      <p className="text-center text-xs text-muted-foreground">{bag.prizes} of {bag.total} are {bag.prizeName}</p>
      <div className="flex min-h-24 max-w-44 content-start flex-wrap justify-center gap-1" role="img" aria-label={`Bag contents: ${bag.prizes} ${bag.prizeName}, ${bag.total - bag.prizes} ${bag.otherName ?? "plain tokens"}`}>
        {Array.from({ length: bag.total }, (_, i) => <Token key={i} prize={i < bag.prizes} />)}
      </div>
      <Button variant="outline" className="min-h-11 w-full whitespace-normal px-2" onClick={draw} aria-label={`Pick from ${bag.label}`}>Pick a token</Button>
      <div className="flex min-h-28 w-full flex-col items-center gap-2" role="status" aria-live="polite" aria-atomic="true">
        {latest !== undefined ? (
          <>
            <div key={draws.count} className="flex items-center gap-2 motion-safe:animate-fade-in"><Token prize={latest} /><span className="text-sm text-card-foreground">{latest ? "Prize token!" : "Non-prize token"}</span></div>
            <p className="text-center text-xs text-muted-foreground">Draw {draws.count} · Returned to bag</p>
            <p className="text-center text-xs text-card-foreground">{draws.prizes} prizes in {draws.count} draws</p>
          </>
        ) : <p className="text-xs text-muted-foreground">No tokens drawn yet</p>}
      </div>
    </div>
  );
};

export default InteractivePrizeBag;
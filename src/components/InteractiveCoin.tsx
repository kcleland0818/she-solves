import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useMotionReduced } from "@/hooks/use-motion-reduced";

const FLIP_MS = 900;

const InteractiveCoin = () => {
  const reduced = useMotionReduced();
  const [flipping, setFlipping] = useState(false);
  const [results, setResults] = useState({ count: 0, heads: 0, latest: "Heads" });
  const timer = useRef<number | undefined>();
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (reduced && pending.current) {
      window.clearTimeout(timer.current);
      pending.current();
    }
  }, [reduced]);

  const flip = () => {
    if (flipping) return;
    const heads = Math.random() < 0.5;
    const reveal = () => {
      pending.current = null;
      setResults(previous => ({ count: previous.count + 1, heads: previous.heads + Number(heads), latest: heads ? "Heads" : "Tails" }));
      setFlipping(false);
    };
    if (reduced) return reveal();
    pending.current = reveal;
    setFlipping(true);
    timer.current = window.setTimeout(reveal, FLIP_MS);
  };

  return (
    <div className="flex flex-col items-center gap-3" role="group" aria-label="Coin flips">
      <div className="flex h-40 w-40 items-end justify-center pb-2" aria-hidden="true">
        <svg viewBox="0 0 120 120" className={`h-28 w-28 ${flipping ? "coin-flip" : ""}`}>
          <circle cx="60" cy="60" r="55" fill="hsl(var(--arcade-gold))" stroke="hsl(var(--arcade-deep))" strokeWidth="4" />
          <circle cx="60" cy="60" r="46" fill="none" stroke="hsl(var(--arcade-deep))" strokeWidth="2" strokeDasharray="3 4" />
          <text x="60" y="65" textAnchor="middle" fill="hsl(var(--arcade-deep))" fontSize="36" fontWeight="800">{results.latest === "Heads" ? "H" : "T"}</text>
          <text x="60" y="87" textAnchor="middle" fill="hsl(var(--arcade-deep))" fontSize="13" fontWeight="800">{results.latest}</text>
        </svg>
      </div>
      <Button variant="outline" className="min-h-11" onClick={flip} disabled={flipping}>Flip coin</Button>
      <div className="flex min-h-16 flex-col items-center justify-center gap-1 text-center" role="status" aria-live="polite" aria-atomic="true">
        <p className="font-semibold text-card-foreground">{flipping ? "Flipping…" : results.count ? `Flip ${results.count}: ${results.latest}!` : "Ready to flip"}</p>
        <p className="text-xs text-muted-foreground">{results.heads} heads · {results.count - results.heads} tails · {results.count} flips</p>
      </div>
    </div>
  );
};

export default InteractiveCoin;
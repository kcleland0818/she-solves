import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ApothecaryScale from "./templates/ApothecaryScale";
import { generateBalancePuzzle } from "@/content/generators/balancePuzzles";
import { getPracticeRounds, markPracticeRound } from "@/lib/progress";

const rollSeed = () => Math.floor(Math.random() * 2 ** 31);

const ApothecaryPractice = ({ onExitPractice }: { onExitPractice: () => void }) => {
  const [seed, setSeed] = useState(rollSeed);
  const [rounds, setRounds] = useState(() => getPracticeRounds("apothecary"));
  const puzzle = useMemo(() => generateBalancePuzzle(seed), [seed]);
  const fresh = () => setSeed(rollSeed());

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-3" aria-label="Balanced scale practice mode">
      <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center text-sm text-card-foreground">
        <strong>Gentle practice:</strong> one mystery jar at a time. No timer, no penalties, and as many fresh jars as you like.
        {rounds > 0 && <p className="mt-1 text-xs text-muted-foreground">Practice jars balanced: {rounds}</p>}
      </div>
      <ApothecaryScale
        key={seed}
        {...puzzle}
        mode="mystery"
        nextLabel="Try another jar →"
        onSolved={() => {
          markPracticeRound("apothecary");
          setRounds(getPracticeRounds("apothecary"));
        }}
        onComplete={fresh}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={fresh}><Shuffle aria-hidden="true" />New jar</Button>
        <Button type="button" variant="ghost" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={onExitPractice}>Back to wrap-up</Button>
      </div>
    </section>
  );
};

export default ApothecaryPractice;

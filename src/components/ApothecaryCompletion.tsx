import { useEffect, useRef } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "./RowanSpeech";
import SkillStamp from "./SkillStamp";
import { getPracticeRounds } from "@/lib/progress";

interface Props {
  onRestart: () => void;
  onPractice?: () => void;
}

const ApothecaryCompletion = ({ onRestart, onPractice }: Props) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rounds = getPracticeRounds("apothecary");
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <section aria-label="Balanced Apothecary completion" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 text-center">
      <div className="text-5xl" aria-hidden="true">🌿⚖️✨</div>
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold text-foreground focus:outline-none">The scales are balanced!</h2>
      <RowanSpeech text="You did not just find answers — you learned why they work. Equal pans led to an unknown jar, and the unknown jar led to your first equation. The Infusion Lab is now open on the garden map!" />
      <SkillStamp label="Master of the Scales" />
      <div className="w-full rounded-2xl border border-border bg-card p-4 text-left">
        <h3 className="mb-3 font-extrabold text-card-foreground">What you can now do</h3>
        <ul className="space-y-2 text-sm text-card-foreground">
          <li className="flex gap-2"><Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />Use balance to show that two amounts are equal.</li>
          <li className="flex gap-2"><Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />Find an unknown amount without guessing.</li>
          <li className="flex gap-2"><Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />Read x as a mystery amount and build a simple equation.</li>
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">Next time, Rowan will show you how to undo a step — one careful pour at a time.</p>
      <div className="flex flex-wrap justify-center gap-2">
        {onPractice && <Button type="button" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={onPractice}><RotateCcw aria-hidden="true" />Practice with fresh jars</Button>}
        <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal px-4 py-2" onClick={onRestart}>Back to the garden map <ArrowRight aria-hidden="true" /></Button>
      </div>
      {rounds > 0 && <p className="text-xs text-muted-foreground">You have balanced {rounds} practice {rounds === 1 ? "jar" : "jars"}.</p>}
    </section>
  );
};

export default ApothecaryCompletion;

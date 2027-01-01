import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import RowanSpeech from "./RowanSpeech";
import lab from "@/assets/infusion-lab.asset.json";
export default function InfusionWelcome({ onStart }: { onStart: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section aria-label="Welcome to the Infusion Lab" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 py-3 text-center">
    <img src={lab.url} width={2160} height={720} alt="A sunlit greenhouse workbench with potion vials, a pipette, and moonflower petals" className="aspect-[3/1] w-full rounded-3xl border-2 border-primary/30 object-cover" />
    <h1 ref={heading} tabIndex={-1} className="text-3xl font-extrabold text-foreground focus:outline-none [overflow-wrap:anywhere]">The Infusion Lab</h1>
    <p className="text-muted-foreground">Recover a missing recipe amount, one gentle step at a time.</p>
    <RowanSpeech text="My apprentice is making a moonflower tonic for the greenhouse plants. They wrote down the recipe steps, but forgot the starting amount of nectar! We can use an undo pipette to work backwards and find it." />
    <div className="w-full rounded-2xl border border-border bg-card p-4 text-left text-card-foreground"><h2 className="mb-3 font-extrabold">What we will discover</h2><ol className="list-decimal space-y-2 pl-5 text-sm"><li>Try adding and doubling drops, then undo each step.</li><li>Reverse a longer recipe, starting with its last step.</li><li>Connect the drops to an equation that finds x.</li></ol></div>
    <p className="text-sm text-muted-foreground">Countable drops. Unlimited retries. No timer. Hints are always nearby.</p>
    <Button size="lg" onClick={onStart}>Step into the Infusion Lab <ArrowRight aria-hidden="true" /></Button>
  </section>;
}

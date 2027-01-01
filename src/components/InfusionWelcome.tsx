import { useEffect, useRef } from "react";
import { ArrowRight, Droplets, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import rowanAvatar from "@/assets/rowan-avatar.webp";
export default function InfusionWelcome({ onStart }: { onStart: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section aria-label="Welcome to the Infusion Lab" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 py-3 text-center">
    <div className="text-4xl" aria-hidden="true">🧪🌿🌙</div>
    <h1 ref={heading} tabIndex={-1} className="text-3xl font-extrabold text-foreground focus:outline-none [overflow-wrap:anywhere]">The Infusion Lab</h1>
    <p className="text-muted-foreground">Recover a missing recipe amount, one gentle step at a time.</p>
    <div className="w-full rounded-3xl border-2 border-primary/30 bg-card p-5 text-left shadow-md">
      <div className="mb-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <img src={rowanAvatar} alt="Rowan, a cottage witch and botanist wearing gardening gloves" width={80} height={80} className="h-20 w-20 rounded-2xl border-2 border-primary/40 object-cover" />
        <div>
          <p className="font-extrabold text-card-foreground">Meet Rowan</p>
          <p className="text-sm text-muted-foreground">Cottage witch, botanist, and very careful herb measurer.</p>
        </div>
      </div>
      <p className="leading-relaxed text-card-foreground">“My apprentice is making a moonflower tonic for the greenhouse plants. They wrote down the recipe steps, but forgot the starting amount of nectar! We can use an undo pipette to work backwards and find it.”</p>
      <ul className="mt-4 space-y-2 text-sm text-card-foreground" aria-label="What you will do">
        <li className="flex items-center gap-2"><Droplets className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span>Try adding and doubling drops, then undo each step.</span></li>
        <li className="flex items-center gap-2"><Undo2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span>Reverse a longer recipe, starting with its last step.</span></li>
        <li className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center font-extrabold text-primary" aria-hidden="true">x</span><span>Connect the drops to an equation that finds x.</span></li>
      </ul>
    </div>
    <p className="text-sm text-muted-foreground">Countable drops. Unlimited retries. No timer. Hints are always nearby.</p>
    <Button size="lg" onClick={onStart}>Step into the Infusion Lab <ArrowRight aria-hidden="true" /></Button>
  </section>;
}

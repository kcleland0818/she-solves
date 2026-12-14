import { ArrowRight, Scale, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import rowanAvatar from "@/assets/rowan-avatar.webp";

const ApothecaryWelcome = ({ onStart }: { onStart: () => void }) => (
  <section aria-label="Welcome to the Balanced Apothecary" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 py-3 text-center">
    <div className="text-4xl" aria-hidden="true">⚖️🌿🏺</div>
    <div className="min-w-0 max-w-full">
      <h1 className="text-3xl font-extrabold text-foreground md:text-4xl [overflow-wrap:anywhere]">The Balanced Apothecary</h1>
      <p className="mt-2 text-muted-foreground">A gentle first step into algebra with Rowan.</p>
    </div>
    <div className="w-full rounded-3xl border-2 border-primary/30 bg-card p-5 text-left shadow-md">
      <div className="mb-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <img src={rowanAvatar} alt="Rowan, a cottage witch and botanist wearing gardening gloves" width={80} height={80} className="h-20 w-20 rounded-2xl border-2 border-primary/40 object-cover" />
        <div>
          <p className="font-extrabold text-card-foreground">Meet Rowan</p>
          <p className="text-sm text-muted-foreground">Cottage witch, botanist, and very careful herb measurer.</p>
        </div>
      </div>
      <p className="leading-relaxed text-card-foreground">“A village baker needs a precise bundle of dried herbs. My old balance scale will help us measure it — and discover the weight of a jar whose label has gone missing.”</p>
      <ul className="mt-4 space-y-2 text-sm text-card-foreground" aria-label="What you will do">
        <li className="flex items-center gap-2"><Scale className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span><strong>Balance</strong> real weights with taps or drag and drop.</span></li>
        <li className="flex items-center gap-2"><Sparkles className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span><strong>Discover</strong> an unknown amount without guessing.</span></li>
        <li className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center font-extrabold text-primary" aria-hidden="true">x</span><span><strong>Write</strong> your first equation using visual tiles.</span></li>
      </ul>
    </div>
    <p className="text-sm text-muted-foreground">Small numbers. Unlimited retries. No timer. Hints are always nearby.</p>
    <Button size="lg" onClick={onStart} className="h-auto min-h-12 max-w-full whitespace-normal px-4 py-3 text-base [overflow-wrap:anywhere]">Step into the Apothecary <ArrowRight aria-hidden="true" /></Button>
  </section>
);

export default ApothecaryWelcome;

import { cn } from "@/lib/utils";
import rowanAvatar from "@/assets/rowan-avatar.webp";

const RowanSpeech = ({ text, className }: { text: string; className?: string }) => (
  <div className={cn("mx-auto flex w-full items-start gap-3 sm:grid sm:max-w-[624px] sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]", className)} role="status" aria-live="polite">
    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-primary/50 bg-secondary shadow-sm">
      <img
        src={rowanAvatar}
        alt=""
        width={44}
        height={44}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover"
        aria-hidden="true"
      />
    </div>
    <div className="min-w-0 max-w-lg rounded-2xl rounded-tl-sm border border-primary/30 bg-card px-4 py-3 shadow-sm">
      <p className="text-sm leading-relaxed text-card-foreground">
        <span className="sr-only">Rowan says: </span>
        {text}
      </p>
    </div>
  </div>
);

export default RowanSpeech;

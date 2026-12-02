import { useRef } from "react";
import { WORLDS, WORLD_LABELS, type World } from "@/lib/world";
import { Button } from "@/components/ui/button";

const ICONS: Record<World, string> = { town: "🏙️", greenhouse: "🌿" };

interface Props {
  world: World;
  onChange: (w: World) => void;
}

const WorldSwitcher = ({ world, onChange }: Props) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const next = (idx + 1) % WORLDS.length;
      onChange(WORLDS[next]);
      refs.current[next]?.focus();
    }
  };
  return (
    <nav aria-label="Choose a world" className="flex justify-center mb-1.5">
      <div role="radiogroup" aria-label="World" className="inline-flex max-w-full gap-0.5 p-0.5 md:gap-1 md:p-1 rounded-full bg-card border border-border shadow-sm">
        {WORLDS.map((w, idx) => {
          const selected = w === world;
          return (
            <Button
              variant="ghost"
              key={w}
              ref={(el) => { refs.current[idx] = el; }}
              type="button"
              role="radio"
              aria-label={WORLD_LABELS[w]}
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(w)}
              onKeyDown={(e) => onKey(e, idx)}
              className={`h-11 min-w-11 px-2.5 md:px-4 rounded-full text-xs md:text-sm font-bold inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selected ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground" : "text-foreground hover:bg-muted"
              }`}
            >
              <span aria-hidden="true">{ICONS[w]}</span>
              <span className="md:hidden">{w === "town" ? "City" : "Greenhouse"}</span>
              <span className="hidden md:inline">{WORLD_LABELS[w]}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default WorldSwitcher;

import { useRef } from "react";
import { WORLDS, WORLD_LABELS, type World } from "@/lib/world";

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
      <div role="radiogroup" aria-label="World" className="inline-flex gap-1 p-1 rounded-full bg-card border border-border shadow-sm">
        {WORLDS.map((w, idx) => {
          const selected = w === world;
          return (
            <button
              key={w}
              ref={(el) => { refs.current[idx] = el; }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(w)}
              onKeyDown={(e) => onKey(e, idx)}
              className={`min-h-[44px] px-3 md:px-4 rounded-full text-xs md:text-sm font-bold inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
              }`}
            >
              <span aria-hidden="true">{ICONS[w]}</span>
              {WORLD_LABELS[w]}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default WorldSwitcher;

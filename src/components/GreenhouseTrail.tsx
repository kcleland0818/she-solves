import { useEffect, useRef, useState, type ReactNode } from "react";
import { Lock, CheckCircle2, ArrowLeft, Sparkles } from "lucide-react";
import { STATIONS, getStation, type StationId } from "@/content/greenhouse/stations";
import { getCompletedStations, isStationUnlocked } from "@/lib/greenhouseProgress";

interface Props {
  topSlot?: ReactNode;
}

// Stepping-stone horizontal offsets (percent) to make a winding trail.
const OFFSETS = [0, 22, 4, 22, 8];

const GreenhouseTrail = ({ topSlot }: Props) => {
  const [completed] = useState(() => getCompletedStations());
  const [openStation, setOpenStation] = useState<StationId | null>(null);
  const [lockedNote, setLockedNote] = useState<string>("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<StationId | null>(null);

  useEffect(() => {
    if (openStation) headingRef.current?.focus();
    else if (returnFocus.current) {
      document.getElementById(`station-${returnFocus.current}`)?.focus();
    }
  }, [openStation]);

  const shell = "min-h-[100dvh] flex flex-col overflow-x-hidden bg-[hsl(95,30%,90%)] dark:bg-[hsl(150,25%,10%)] text-[hsl(150,35%,14%)] dark:text-[hsl(45,40%,92%)]";

  if (openStation) {
    const s = getStation(openStation);
    return (
      <main className={shell}>
        <header className="pt-2 md:pt-4 px-3">{topSlot}</header>
        <div className="flex-1 flex items-center justify-center p-4">
          <section className="max-w-md w-full rounded-3xl border-2 border-[hsl(35,45%,55%)] bg-[hsl(45,60%,96%)] dark:bg-[hsl(150,20%,16%)] p-6 text-center shadow-xl">
            <div className="text-5xl mb-2" aria-hidden="true">{s.icon}</div>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold focus:outline-none">{s.title}</h2>
            <p className="mt-1 font-semibold">{s.topic}</p>
            <p className="mt-4 inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Coming soon — Rowan is preparing the scales.
            </p>
            <button
              type="button"
              onClick={() => { returnFocus.current = s.id; setOpenStation(null); }}
              className="mt-6 min-h-[44px] px-5 rounded-full bg-[hsl(150,40%,22%)] text-[hsl(45,60%,96%)] font-bold inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to the garden trail
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className={shell}>
      <header className="pt-2 md:pt-4 px-3 text-center">
        {topSlot}
        <h1 className="text-xl md:text-4xl font-extrabold">
          <span aria-hidden="true">🌿 </span>The Alchemist's Greenhouse
        </h1>
        <p className="text-xs md:text-base">Follow the stone path. Each station opens the next one.</p>
      </header>

      <div className="relative flex-1 w-full max-w-xl mx-auto px-4 py-6">
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d="M28 8 C 80 18, 80 22, 70 28 S 20 40, 36 48 S 85 60, 74 68 S 30 80, 42 92"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="0.5 4"
            className="stroke-[hsl(30,25%,55%)]"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 10 }}
          />
        </svg>
        <ol className="relative flex flex-col gap-5 md:gap-7">
          {STATIONS.map((s, i) => {
            const unlocked = isStationUnlocked(s.id, completed);
            const done = completed.has(s.id);
            const prereq = s.prerequisite ? getStation(s.prerequisite).title : "";
            const status = done ? "Finished" : unlocked ? "Open" : `Locked. Finish ${prereq} to open this.`;
            return (
              <li key={s.id} style={{ marginLeft: `${OFFSETS[i]}%` }} className="w-[min(16rem,78%)]">
                <button
                  id={`station-${s.id}`}
                  type="button"
                  aria-label={`Station ${i + 1}: ${s.title}. ${s.topic}. ${status}`}
                  onClick={() => {
                    if (unlocked) { setLockedNote(""); setOpenStation(s.id); }
                    else setLockedNote(`${s.title} is still sealed. Finish ${prereq} to open it.`);
                  }}
                  className={`w-full min-h-[64px] text-left flex items-center gap-3 p-3 rounded-[2rem] border-2 shadow-md transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-ring ${
                    unlocked
                      ? "bg-[hsl(45,60%,96%)] dark:bg-[hsl(150,20%,18%)] border-[hsl(150,35%,30%)] dark:border-[hsl(95,35%,60%)] motion-safe:hover:scale-[1.03]"
                      : "bg-[hsl(40,15%,85%)] dark:bg-[hsl(150,10%,20%)] border-dashed border-[hsl(30,15%,40%)] dark:border-[hsl(40,15%,60%)]"
                  }`}
                >
                  <span className="relative text-3xl shrink-0 w-12 h-12 rounded-full bg-[hsl(95,30%,82%)] dark:bg-[hsl(150,20%,28%)] flex items-center justify-center" aria-hidden="true">
                    {unlocked ? s.icon : "🌸"}
                    {!unlocked && <Lock className="absolute -bottom-1 -right-1 w-5 h-5 p-0.5 rounded-full bg-[hsl(350,45%,35%)] text-white" />}
                    {done && <CheckCircle2 className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-[hsl(150,50%,25%)]" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wide">Station {i + 1} · {done ? "Finished" : unlocked ? "Open" : "Sealed"}</span>
                    <span className="block font-extrabold leading-tight">{s.title}</span>
                    <span className="block text-xs">{unlocked ? s.topic : `Finish ${prereq} to open this.`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p role="status" aria-live="polite" className="relative mt-4 text-center font-semibold min-h-[1.5rem]">
          {lockedNote}
        </p>
      </div>
    </main>
  );
};

export default GreenhouseTrail;

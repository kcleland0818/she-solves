import { useEffect, useRef, useState, type ReactNode } from "react";
import { Lock, CheckCircle2, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import greenhouseMapBg from "@/assets/greenhouse-map-bg.jpg";
import greenhouseMapMobile from "@/assets/greenhouse-map-mobile.jpg";
import { STATIONS, getStation, type StationId } from "@/content/greenhouse/stations";
import { getCompletedStations, isStationUnlocked, markStationComplete } from "@/lib/greenhouseProgress";
import LessonRunner from "@/components/LessonRunner";
import apothecaryLesson from "@/content/lessons/apothecary.json";
import infusionLesson from "@/content/lessons/infusion.json";
import ContinueButton from "@/components/ContinueButton";
import { firstUnfinishedActivity, isLessonInProgress } from "@/lib/resume";
import type { Lesson } from "@/content/lessons/types";

interface Props {
  topSlot?: ReactNode;
}

const MAP_POSITIONS: Record<StationId, { top: string; left: string; shortTitle: string }> = {
  apothecary: { top: "70%", left: "17%", shortTitle: "Apothecary" },
  infusion: { top: "22%", left: "20%", shortTitle: "Infusion Lab" },
  harvest: { top: "45%", left: "47%", shortTitle: "Harvest Benches" },
  "seed-plots": { top: "31%", left: "82%", shortTitle: "Seed Plots" },
  "tea-market": { top: "72%", left: "84%", shortTitle: "Tea Market" },
};

const GreenhouseTrail = ({ topSlot }: Props) => {
  const [completed, setCompleted] = useState(() => getCompletedStations());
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

  const apothecary = apothecaryLesson as Lesson;
  const resumeIdx = firstUnfinishedActivity(apothecary);
  const apothecaryInProgress = isLessonInProgress(apothecary, completed.has("apothecary"));

  const infusion = infusionLesson as Lesson;
  const infusionResumeIdx = firstUnfinishedActivity(infusion);
  const infusionInProgress = isLessonInProgress(infusion, completed.has("infusion"));

  if (openStation === "apothecary" || openStation === "infusion") {
    const activeStation = openStation;
    const activeLesson = activeStation === "apothecary" ? apothecary : infusion;
    const activeResume = activeStation === "apothecary" ? resumeIdx : infusionResumeIdx;
    const inProgress = activeStation === "apothecary" ? apothecaryInProgress : infusionInProgress;
    return (
      <LessonRunner
        key={activeStation}
        lesson={activeLesson}
        initialStage={inProgress && activeResume !== null ? { kind: "activity", idx: activeResume } : undefined}
        topSlot={topSlot}
        exitDestination="garden map"
        onLessonComplete={() => {
          markStationComplete(activeStation);
          setCompleted(getCompletedStations());
        }}
        onExit={() => {
          returnFocus.current = activeStation;
          setOpenStation(null);
        }}
      />
    );
  }

  if (openStation) {
    const s = getStation(openStation);
    return (
      <main className="min-h-[100dvh] flex flex-col overflow-x-hidden bg-background text-foreground">
        <header className="pt-2 md:pt-4 px-[12px]">{topSlot}</header>
        <div className="flex-1 flex items-center justify-center p-4">
          <section className="max-w-md w-full rounded-3xl border-2 border-border bg-card p-6 text-center text-card-foreground shadow-xl">
            <div className="text-5xl mb-2" aria-hidden="true">{s.icon}</div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold focus:outline-none">{s.title}</h1>
            <p className="mt-1 font-semibold">{s.topic}</p>
            <p className="mt-4 inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Coming soon — Rowan is preparing this station.
            </p>
            <Button
              type="button"
              onClick={() => { returnFocus.current = s.id; setOpenStation(null); }}
              className="mt-6 min-h-[44px] px-5 rounded-full bg-primary text-primary-foreground font-bold inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to the garden map
            </Button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] flex flex-col overflow-x-hidden bg-background text-foreground">
      <a
        href="#greenhouse-stations"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-3 focus:rounded-md"
      >
        Skip to garden stations
      </a>

      <header className="relative z-10 shrink-0 pt-2 pb-1.5 md:pt-4 md:pb-2 px-[12px] md:px-4 text-center">
        {topSlot}
        {apothecaryInProgress && resumeIdx !== null && (
          <ContinueButton
            place={apothecary.shopName}
            step={resumeIdx + 1}
            total={apothecary.activities.length}
            onContinue={() => setOpenStation("apothecary")}
          />
        )}
        {infusionInProgress && infusionResumeIdx !== null && isStationUnlocked("infusion", completed) && (
          <ContinueButton place={infusion.shopName} step={infusionResumeIdx + 1} total={infusion.activities.length} onContinue={() => setOpenStation("infusion")} />
        )}
        <h1 className="text-xl md:text-4xl font-extrabold leading-tight">
          <span aria-hidden="true">🌿 </span>The Alchemist's Greenhouse
        </h1>
        <p className="text-[11px] md:text-base text-muted-foreground">
          Follow the garden path. Finish each station to open the next.
        </p>
      </header>

      <div className="relative flex-1 w-full flex items-stretch md:items-center justify-center">
        <div
          className="relative w-full min-h-[133.333vw] md:min-h-0 md:aspect-[1920/1088] shrink-0"
        >
          <picture>
            <source media="(max-width: 767px)" srcSet={greenhouseMapMobile} />
            <img
              src={greenhouseMapBg}
              width={1920}
              height={1088}
              className="absolute inset-0 block h-full w-full md:static md:h-auto"
              alt="An illustrated greenhouse garden with an apothecary, infusion lab, harvest benches, seed plots, and tea market connected by a winding stone path."
            />
          </picture>
          <nav id="greenhouse-stations" aria-label="Greenhouse station locations" tabIndex={-1} className="focus:outline-none">
            <ol className="contents">
              {STATIONS.map((s, i) => {
                const unlocked = isStationUnlocked(s.id, completed);
                const done = completed.has(s.id);
                const prereq = s.prerequisite ? getStation(s.prerequisite).title : "";
                const status = done ? "Finished" : unlocked ? "Open" : `Locked. Finish ${prereq} to open this.`;
                const position = MAP_POSITIONS[s.id];

                return (
                  <li key={s.id} className="contents">
                    <Button
                      variant="ghost"
                      id={`station-${s.id}`}
                      type="button"
                      aria-label={`Station ${i + 1}: ${s.title}. ${s.topic}. ${status}`}
                      onClick={() => {
                        if (unlocked) {
                          setLockedNote("");
                          setOpenStation(s.id);
                        } else {
                          setLockedNote(`${s.title} is still sealed. Finish ${prereq} to open it.`);
                        }
                      }}
                      className="absolute z-10 h-auto p-0 -translate-x-1/2 -translate-y-1/2 rounded-full hover:bg-transparent focus:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2"
                      style={{ top: position.top, left: position.left }}
                    >
                      <span className={`relative flex flex-col items-center ${unlocked && !done ? "motion-safe:animate-[bounce_3s_ease-in-out_infinite]" : ""}`}>
                        <span
                          className={`relative w-11 h-11 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl md:text-2xl shadow-lg border-2 ${
                            unlocked
                              ? "bg-card text-card-foreground border-card ring-2 ring-primary/60"
                              : "bg-muted text-muted-foreground border-border border-dashed"
                          }`}
                          aria-hidden="true"
                        >
                          {unlocked ? s.icon : "🌸"}
                          <span className="absolute -top-1.5 -left-1.5 w-5 h-5 md:w-6 md:h-6 rounded-full bg-primary text-primary-foreground border-2 border-card text-[10px] md:text-xs font-extrabold flex items-center justify-center">
                            {i + 1}
                          </span>
                          {!unlocked && (
                            <Lock className="absolute -bottom-1 -right-1 w-5 h-5 p-0.5 rounded-full bg-card text-card-foreground border border-border" />
                          )}
                          {done && (
                            <CheckCircle2 className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-card text-primary" />
                          )}
                        </span>
                        <span className="mt-1 text-[11px] md:text-xs font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm bg-card/95 text-card-foreground border border-border/60">
                          {position.shortTitle}
                        </span>
                      </span>
                    </Button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>

      <p role="status" aria-live="polite" className={`shrink-0 px-4 text-center text-xs md:text-sm font-semibold ${lockedNote ? "py-2" : "h-0 overflow-hidden"}`}>
        {lockedNote}
      </p>
    </main>
  );
};

export default GreenhouseTrail;

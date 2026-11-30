import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import LucySpeech from "@/components/LucySpeech";
import SkillStamp from "@/components/SkillStamp";
import { celebratoryOpener, skillBeat } from "@/lib/celebrate";
import { mulberry32 } from "@/content/generators/mulberry32";

export interface ClawMachine {
  items: { emoji: string; name: string; count: number }[];
  target: string;
  plays: number;
  seed: number;
}

/** Deterministic simulated plays: each play grabs one plushie at random (with replacement). */
export const simulatePlays = (m: ClawMachine): number => {
  const rng = mulberry32(m.seed);
  const total = m.items.reduce((n, i) => n + i.count, 0);
  const target = m.items.find((i) => i.name === m.target)?.count ?? 0;
  let wins = 0;
  for (let i = 0; i < m.plays; i++) if (rng() * total < target) wins++;
  return wins;
};
export const expectedWins = (m: ClawMachine) => {
  const total = m.items.reduce((n, i) => n + i.count, 0);
  return total > 0 ? (m.plays * (m.items.find((i) => i.name === m.target)?.count ?? 0)) / total : 0;
};

const plural = (w: string) => (w.endsWith("s") ? `${w}es` : `${w}s`);

interface Props {
  machines: ClawMachine[];
  heading: string;
  intro: string;
  discoveryIntro?: string;
  skillLabel: string;
  nextLabel?: string;
  onComplete: () => void;
}

const PredictionSimulator = ({ machines, heading, intro, discoveryIntro = "Let's explore before making a forecast. This practice machine has four plushies. Change how many are bears and watch their chance change. Each play picks one plushie at random, and we put it back so the chance stays the same.", skillLabel, nextLabel = "Finish →", onComplete }: Props) => {
  const [phase, setPhase] = useState<"explore" | "challenge">("explore");
  const [bears, setBears] = useState(2);
  const [draws, setDraws] = useState({ count: 0, bears: 0, latest: "" });
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState("");
  const [predicted, setPredicted] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [feedback, setFeedback] = useState(intro);
  const m = machines[idx];
  const total = m.items.reduce((n, i) => n + i.count, 0);
  const targetCount = m.items.find((i) => i.name === m.target)?.count ?? 0;
  const expected = expectedWins(m);
  const last = idx === machines.length - 1;

  const explore = () => {
    const bear = Math.random() * 4 < bears;
    setDraws(previous => ({ count: previous.count + 1, bears: previous.bears + Number(bear), latest: bear ? "bear" : "rabbit" }));
    setFeedback("One play can surprise us! We return the plushie after every grab. A forecast is about what to expect over many plays, not a promise for the next one.");
  };

  if (phase === "explore") return (
    <section className="flex w-full max-w-lg mx-auto flex-col gap-4" aria-label={heading}>
      <h2 className="text-2xl font-bold text-foreground text-center">{heading}</h2>
      <p className="text-center text-xs text-muted-foreground">Discover</p>
      <LucySpeech text={draws.count ? feedback : discoveryIntro} />
      <div className="rounded-lg border-4 border-arcade-deep bg-card p-4 flex flex-col items-center gap-4">
        <p className="text-sm font-semibold text-card-foreground">Practice machine · 4 plushies</p>
        <svg viewBox="0 0 160 60" className="h-12 w-32" aria-hidden="true">
          <path d="M10 5 H150 M80 5 V28 M80 28 L60 42 L66 54 M80 28 L100 42 L94 54" fill="none" stroke="hsl(var(--card-foreground))" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <ul className="grid w-full grid-cols-4 gap-2 text-center" aria-label="Practice machine plushies">
          {Array.from({ length: 4 }, (_, idx) => <li key={idx} className="flex flex-col gap-1 text-xs text-card-foreground"><span aria-hidden="true" className="text-3xl">{idx < bears ? "🐻" : "🐰"}</span>{idx < bears ? "Bear" : "Rabbit"}</li>)}
        </ul>
        <div className="w-full space-y-3">
          <label id="practice-bears-label" htmlFor="practice-bears" className="block text-sm font-medium text-card-foreground">Bears: {bears} · Rabbits: {4 - bears}</label>
          <div className="flex min-h-11 items-center">
            <Slider id="practice-bears" aria-labelledby="practice-bears-label" aria-valuetext={`${bears} bears and ${4 - bears} rabbits`} value={[bears]} min={0} max={4} step={1} onValueChange={([value]) => { setBears(value); setDraws({ count: 0, bears: 0, latest: "" }); }} />
          </div>
        </div>
        <p className="text-center text-sm text-card-foreground" role="status">Chance of a bear: <strong>{bears}/4</strong>. {bears === 0 ? "No bears means no chance of grabbing one." : bears === 4 ? "Every plushie is a bear, so a bear is certain." : `${bears} of the 4 equally likely plushies are bears.`}</p>
        <Button variant="outline" className="min-h-11" onClick={explore}>Try one grab <span aria-hidden="true">🕹️</span></Button>
        <div className="flex min-h-16 flex-col justify-center gap-1 text-center" role="status" aria-live="polite" aria-atomic="true">
          <p className="text-sm text-card-foreground">{draws.count ? `Grab ${draws.count}: ${draws.latest === "bear" ? "🐻 Bear" : "🐰 Rabbit"} · Returned to machine` : "No plushies grabbed yet"}</p>
          <p className="text-xs text-muted-foreground">{draws.bears} bears in {draws.count} grabs</p>
        </div>
      </div>
      <p className="text-center text-sm text-foreground">A forecast uses <strong>chance × number of plays</strong>. With this machine, {bears}/4 × 8 plays = about <strong>{bears * 2} bears</strong>. Your actual wins may be different.</p>
      <Button className="min-h-11 mx-auto" onClick={() => { setPhase("challenge"); setFeedback(intro); }}>Try the Challenge! <span aria-hidden="true">→</span></Button>
    </section>
  );

  const check = () => {
    const explanation = `The machine has ${targetCount} ${targetCount === 1 ? m.target : plural(m.target)} out of ${total} plushies, so each play has a ${targetCount}/${total} chance of winning one. Multiply that chance by ${m.plays} plays: ${targetCount}/${total} × ${m.plays} = ${expected}.`;
    if (Number(guess) === expected) {
      setPredicted(true);
      setFeedback(`${celebratoryOpener("arcade")} ${explanation} Your prediction of ${expected} is right. Let's play and see what really happens!`);
    } else {
      setFeedback(`Not quite. First find the chance of getting a ${m.target}: compare how many of that plushie are in the machine with the total number of plushies. Multiply that fraction by the number of plays to estimate your wins, then try again.`);
    }
  };
  const run = () => {
    const wins = simulatePlays(m);
    setResult(wins);
    const diff = wins === expected ? "exactly what we predicted" : `${Math.abs(wins - expected)} ${wins > expected ? "more" : "fewer"} than we predicted`;
    setFeedback(`We won ${wins} ${plural(m.target)} — ${diff}. Real results bounce around, but probability tells us what to expect over many plays. ${skillBeat(skillLabel)}`);
  };
  const advance = () => {
    if (last) return onComplete();
    setIdx(idx + 1); setGuess(""); setPredicted(false); setResult(null);
    setFeedback("A new machine just got restocked! Make your forecast.");
  };

  return (
    <section className="flex flex-col gap-4 max-w-lg mx-auto w-full" aria-label={heading}>
      <h2 className="text-2xl font-bold text-foreground text-center">{heading}</h2>
      <p className="text-center text-xs text-muted-foreground">Machine {idx + 1} of {machines.length}</p>
      <LucySpeech text={feedback} />
      <div className="bg-card border-4 border-arcade-deep rounded-2xl p-4">
        <p className="text-sm font-semibold text-card-foreground text-center mb-2">Inside the claw machine ({total} plushies)</p>
        <ul className="flex flex-wrap justify-center gap-3" aria-label="Plushies in the machine">
          {m.items.map((it) => (
            <li key={it.name} className="flex flex-col items-center text-xs text-card-foreground">
              <span className="text-2xl" aria-hidden="true">{it.emoji.repeat(Math.min(it.count, 4))}</span>
              {it.count} {it.count === 1 ? it.name : plural(it.name)}
            </li>
          ))}
        </ul>
      </div>
      {!predicted ? (
        <form className="bg-card border border-border rounded-xl p-4 flex flex-col items-center gap-3" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <label htmlFor="forecast" className="text-sm font-medium text-card-foreground text-center">
            If you play {m.plays} times, about how many {plural(m.target)} should you expect to win?
          </label>
          <Input id="forecast" inputMode="numeric" className="w-24 text-center min-h-11" value={guess} onChange={(e) => setGuess(e.target.value)} />
          <Button type="submit" className="min-h-11" disabled={!guess}>Check</Button>
        </form>
      ) : result === null ? (
        <div className="flex justify-center"><Button className="min-h-11" onClick={run}>Play {m.plays} times <span aria-hidden="true">🕹️</span></Button></div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <dl className="grid grid-cols-2 gap-3 w-full text-center">
            <div className="bg-card border border-border rounded-xl p-3"><dt className="text-xs text-muted-foreground">Expected</dt><dd className="text-2xl font-bold text-card-foreground">{expected}</dd></div>
            <div className="bg-card border border-border rounded-xl p-3"><dt className="text-xs text-muted-foreground">Actually won</dt><dd className="text-2xl font-bold text-card-foreground">{result}</dd></div>
          </dl>
          <SkillStamp label={skillLabel} />
          <Button className="min-h-11" onClick={advance}>{last ? nextLabel : "Next machine →"}</Button>
        </div>
      )}
    </section>
  );
};

export default PredictionSimulator;

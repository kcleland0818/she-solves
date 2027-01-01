import PotionReverser, { type PotionLesson } from "./templates/PotionReverser";
import data from "@/content/greenhouse/infusion/scene1.json";
export default function InfusionScene1({ onComplete }: { onComplete: () => void }) { return <PotionReverser {...data as PotionLesson} onComplete={onComplete} />; }

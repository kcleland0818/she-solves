import PotionReverser, { type PotionLesson } from "./templates/PotionReverser";
import data from "@/content/greenhouse/infusion/scene2.json";
export default function InfusionScene2({ onComplete }: { onComplete: () => void }) { return <PotionReverser {...data as PotionLesson} onComplete={onComplete} />; }

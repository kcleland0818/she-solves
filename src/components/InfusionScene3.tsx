import { useState } from "react";
import EquationTiles from "./templates/EquationTiles";
import data from "@/content/greenhouse/infusion/scene3.json";
export default function InfusionScene3({ onComplete }: { onComplete: () => void }) {
  const [index, setIndex] = useState(0);
  return <EquationTiles key={index} {...data.puzzles[index]} undoMode={data.puzzles[index].undoMode as "add" | "double"} intro={data.intro} ingredient="moonflower nectar" onComplete={() => index + 1 < data.puzzles.length ? setIndex(index + 1) : onComplete()} />;
}

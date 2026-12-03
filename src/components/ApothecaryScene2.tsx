import ApothecaryScale from "./templates/ApothecaryScale";
import data from "@/content/greenhouse/scene2.json";

const ApothecaryScene2 = ({ onComplete }: { onComplete: () => void }) => (
  <ApothecaryScale {...data} mode="mystery" onComplete={onComplete} />
);

export default ApothecaryScene2;

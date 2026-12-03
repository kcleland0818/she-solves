import ApothecaryScale from "./templates/ApothecaryScale";
import data from "@/content/greenhouse/scene1.json";

const ApothecaryScene1 = ({ onComplete }: { onComplete: () => void }) => (
  <ApothecaryScale {...data} mode="known" onComplete={onComplete} />
);

export default ApothecaryScene1;

import EquationTiles from "./templates/EquationTiles";
import data from "@/content/greenhouse/scene3.json";

const ApothecaryScene3 = ({ onComplete }: { onComplete: () => void }) => (
  <EquationTiles {...data} onComplete={onComplete} />
);

export default ApothecaryScene3;

import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  place: string;
  step: number;
  total: number;
  onContinue: () => void;
}

/** Clear, single-tap way back into a lesson a student left part-way through. */
const ContinueButton = ({ place, step, total, onContinue }: Props) => (
  <div className="flex justify-center mt-1.5">
    <Button type="button" onClick={onContinue} className="h-auto min-h-11 max-w-full whitespace-normal rounded-full px-4 py-2 text-xs md:text-sm font-bold shadow-sm [overflow-wrap:anywhere]">
      <Play aria-hidden="true" />
      Continue {place}: activity {step} of {total}
    </Button>
  </div>
);

export default ContinueButton;

import type { BalancePuzzle } from "@/components/templates/ApothecaryScale";
import { mulberry32, pick, randInt } from "./mulberry32";

const INGREDIENTS = [
  { ingredient: "dried elderberries", ingredientEmoji: "🫐" },
  { ingredient: "rosehips", ingredientEmoji: "🌹" },
  { ingredient: "dried chamomile", ingredientEmoji: "🌼" },
  { ingredient: "dried lavender", ingredientEmoji: "🌿" },
] as const;

/** Every puzzle uses small whole amounts and a weight bank that can make 1–10. */
export const generateBalancePuzzle = (seed: number): BalancePuzzle => {
  const rng = mulberry32(seed);
  const target = randInt(rng, 1, 10);
  const weights = [1, 2, 3, 4, 5];
  for (let i = weights.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [weights[i], weights[j]] = [weights[j], weights[i]];
  }
  const plant = pick(rng, INGREDIENTS);
  return {
    heading: "🏺 Mystery Jar Practice",
    intro: `A new jar of ${plant.ingredient} needs a label. Add or remove weights until the pans balance. The balanced right pan will show the jar’s weight.`,
    success: "You used equal amounts to reveal the unknown. Each new jar gives you another chance to practise the same idea.",
    skillLabel: "Finding an Unknown Amount",
    target,
    weights,
    ...plant,
  };
};

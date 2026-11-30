import type { Bag } from "@/content/generators/probability";

/** Draw with replacement: exploring never changes the question's probabilities. */
export const drawPrizeToken = (bag: Bag, rng: () => number = Math.random): boolean =>
  Math.floor(rng() * bag.total) < bag.prizes;
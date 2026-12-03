import { describe, expect, it } from "vitest";
import { generateBalancePuzzle } from "./balancePuzzles";

const canMake = (target: number, weights: number[]) => {
  const reachable = new Set([0]);
  for (const weight of weights) {
    for (const sum of [...reachable]) reachable.add(sum + weight);
  }
  return reachable.has(target);
};

describe("balance puzzle generator", () => {
  it("produces 20 solvable small-number puzzles from one function", () => {
    for (let seed = 0; seed < 20; seed++) {
      const puzzle = generateBalancePuzzle(seed);
      expect(puzzle.target).toBeGreaterThanOrEqual(1);
      expect(puzzle.target).toBeLessThanOrEqual(10);
      expect(canMake(puzzle.target, puzzle.weights)).toBe(true);
      expect(puzzle.ingredient).toBeTruthy();
    }
  });

  it("is reproducible and varies the jars and weight order", () => {
    expect(generateBalancePuzzle(42)).toEqual(generateBalancePuzzle(42));
    expect(generateBalancePuzzle(1)).not.toEqual(generateBalancePuzzle(2));
  });
});

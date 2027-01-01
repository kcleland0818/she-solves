import { describe, expect, it } from "vitest";
import { applyRecipeStep, generateUndoRecipe, inverseStep, recipeEnd, sameStep } from "./undoRecipes";

describe("infusion recipe rules", () => {
  it("undoes addition by subtracting the same drops", () => {
    expect(inverseStep({ kind: "add", amount: 3 })).toEqual({ kind: "subtract", amount: 3 });
    expect(applyRecipeStep(7, inverseStep({ kind: "add", amount: 3 }))).toBe(4);
  });
  it("undoes doubling by halving", () => {
    expect(applyRecipeStep(8, inverseStep({ kind: "double", amount: 2 }))).toBe(4);
  });
  it("reverses a recipe in last-to-first order", () => {
    const recipe = { start: 2, steps: [{ kind: "add" as const, amount: 3 }, { kind: "double" as const, amount: 2 }] };
    expect(recipeEnd(recipe)).toBe(10);
    expect(sameStep(inverseStep(recipe.steps[1]), { kind: "subtract", amount: 3 })).toBe(false);
    expect(recipe.steps.slice().reverse().map(inverseStep).reduce(applyRecipeStep, recipeEnd(recipe))).toBe(2);
  });
  it("produces reproducible, varied whole-number recipes with at most ten drops at every step", () => {
    expect(generateUndoRecipe(42)).toEqual(generateUndoRecipe(42));
    const unique = new Set<string>();
    for (let seed = 0; seed < 500; seed++) {
      const recipe = generateUndoRecipe(seed);
      unique.add(JSON.stringify(recipe));
      let value = recipe.start;
      for (const step of [...recipe.steps, ...recipe.steps.slice().reverse().map(inverseStep)]) {
        value = applyRecipeStep(value, step);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(10);
      }
      expect(value).toBe(recipe.start);
    }
    expect(unique.size).toBeGreaterThanOrEqual(20);
  });
});

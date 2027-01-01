import { mulberry32, randInt } from "./mulberry32";

export type RecipeStep = { kind: "add" | "subtract" | "double" | "halve"; amount: number };
export interface UndoRecipe { start: number; steps: RecipeStep[] }
export function applyRecipeStep(value: number, step: RecipeStep): number {
  switch (step.kind) {
    case "add": return value + step.amount;
    case "subtract": return value - step.amount;
    case "double": return value * 2;
    case "halve": return value / 2;
  }
}
export function inverseStep(step: RecipeStep): RecipeStep {
  return { kind: ({ add: "subtract", subtract: "add", double: "halve", halve: "double" } as const)[step.kind], amount: step.amount };
}
export const sameStep = (a: RecipeStep, b: RecipeStep) => a.kind === b.kind && (a.kind === "double" || a.kind === "halve" || a.amount === b.amount);
export const recipeEnd = (recipe: UndoRecipe) => recipe.steps.reduce(applyRecipeStep, recipe.start);
export const stepLabel = (step: RecipeStep) => step.kind === "double" ? "Double the drops" : step.kind === "halve" ? "Halve the drops" : `${step.kind === "add" ? "Add" : "Take out"} ${step.amount} ${step.amount === 1 ? "drop" : "drops"}`;
export function generateUndoRecipe(seed: number): UndoRecipe {
  const rng = mulberry32(seed);
  const start = randInt(rng, 1, 3);
  const amount = randInt(rng, 1, 2);
  const add: RecipeStep = { kind: "add", amount };
  const double: RecipeStep = { kind: "double", amount: 2 };
  const variant = randInt(rng, 0, 3);
  return { start, steps: variant === 0 ? [add] : variant === 1 ? [double] : variant === 2 ? [add, double] : [double, add] };
}

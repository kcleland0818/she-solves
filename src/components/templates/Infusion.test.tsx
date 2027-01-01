import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PotionReverser from "./PotionReverser";
import { diagnoseUndoEquation, undoEquationIsCorrect, scrambleUndoTiles } from "./EquationTiles";
import { getCompletedStations, isStationUnlocked, markStationComplete } from "@/lib/greenhouseProgress";
import { getCompletedActivities, getPracticeRounds } from "@/lib/progress";
import InfusionPractice from "@/components/InfusionPractice";
import infusionLesson from "@/content/lessons/infusion.json";
import { validateLesson } from "@/content/lessons/validate";
import { generateUndoRecipe, inverseStep, stepLabel } from "@/content/generators/undoRecipes";

afterEach(cleanup);
beforeEach(() => { localStorage.clear(); localStorage.setItem("shesolves:reduce-motion", "on"); document.documentElement.dataset.reduceMotion = "true"; });

describe("Infusion Lab interactions", () => {
  it("registers all three activities and practice with the lesson runner", () => {
    expect(validateLesson(infusionLesson)).toEqual({ valid: true, issues: [] });
  });
  it("requires trying the recipe before choosing an undo", () => {
    render(<PotionReverser heading="Test recipe" intro="Try it" discovery recipes={[{ start: 4, steps: [{ kind: "add", amount: 3 }] }]} skillLabel="Undo" nextLabel="Next" onComplete={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Check undo step" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Do Step 1: Add 3 drops" }));
    expect(screen.getByText("7 drops", { exact: true })).toBeInTheDocument();
  });
  it("rejects the wrong undo order without changing drops or completing an answer", () => {
    const solved = vi.fn();
    render(<PotionReverser heading="Test recipe" intro="Try it" recipes={[{ start: 2, steps: [{ kind: "add", amount: 3 }, { kind: "double", amount: 2 }] }]} skillLabel="Undo" nextLabel="Next" onSolved={solved} onComplete={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Take out 3 drops" }));
    fireEvent.click(screen.getByRole("button", { name: "Check undo step" }));
    expect(screen.getByText("10 drops", { exact: true })).toBeInTheDocument();
    expect(solved).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Halve the drops" }));
    fireEvent.click(screen.getByRole("button", { name: "Check undo step" }));
    expect(screen.getByText("5 drops", { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Take out 3 drops" }));
    fireEvent.click(screen.getByRole("button", { name: "Check undo step" }));
    expect(screen.getByText("2 drops", { exact: true })).toBeInTheDocument();
    expect(solved).toHaveBeenCalledTimes(1);
  });
  it("validates two-sided undo equations, not just enough tiles or the original recipe", () => {
    expect(undoEquationIsCorrect(["7", "−", "3", "=", "x"], 3, 7, "add")).toBe(true);
    expect(undoEquationIsCorrect(["x", "=", "8", "÷", "2"], 2, 8, "double")).toBe(true);
    for (const answer of [["=", "7", "−", "3"], ["7", "−", "3", "="], ["x", "+", "3", "=", "7"], ["7", "+", "3", "=", "x"], ["7", "−", "3", "=", "=", "x"]]) {
      expect(undoEquationIsCorrect(answer, 3, 7, "add")).toBe(false);
    }
  });
  it("scrambles tiles without displaying the solution in bank order", () => {
    for (const random of [0, 0.2, 0.5, 0.9, 0.999]) {
      const tiles = scrambleUndoTiles(3, 7, "add", () => random);
      expect(undoEquationIsCorrect(tiles.filter(t => !["+", "÷"].includes(t)), 3, 7, "add")).toBe(false);
    }
  });
  it("identifies adding again instead of undoing addition on either side of equals", () => {
    expect(diagnoseUndoEquation(["7", "+", "3", "=", "x"], 3, 7, "add").kind).toBe("wrong-operation");
    expect(diagnoseUndoEquation(["x", "=", "7", "+", "3"], 3, 7, "add").kind).toBe("wrong-operation");
  });
  it("identifies subtracting instead of undoing doubling", () => {
    expect(diagnoseUndoEquation(["8", "−", "2", "=", "x"], 2, 8, "double").kind).toBe("wrong-operation");
  });
  it("distinguishes misplaced x, copied recipes, reversed amounts and missing calculations", () => {
    expect(diagnoseUndoEquation(["7", "−", "x", "=", "3"], 3, 7, "add").kind).toBe("x-placement");
    expect(diagnoseUndoEquation(["x", "+", "3", "=", "7"], 3, 7, "add").kind).toBe("original-recipe");
    expect(diagnoseUndoEquation(["3", "−", "7", "=", "x"], 3, 7, "add").kind).toBe("starting-amount");
    expect(diagnoseUndoEquation(["7", "=", "x"], 3, 7, "add").kind).toBe("missing-calculation");
    expect(diagnoseUndoEquation(["8", "÷", "7", "=", "x"], 2, 8, "double").kind).toBe("wrong-amount");
  });
  it("counts solved practice once without changing story progress", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(42 / 2 ** 31);
    render(<InfusionPractice onExitPractice={vi.fn()} />);
    const recipe = generateUndoRecipe(42);
    fireEvent.click(screen.getByRole("button", { name: "New recipe" }));
    expect(getPracticeRounds("infusion")).toBe(0);
    cleanup();
    render(<InfusionPractice onExitPractice={vi.fn()} />);
    for (const step of recipe.steps.slice().reverse()) {
      fireEvent.click(screen.getByRole("button", { name: stepLabel(inverseStep(step)) }));
      fireEvent.click(screen.getByRole("button", { name: "Check undo step" }));
    }
    expect(getPracticeRounds("infusion")).toBe(1);
    expect([...getCompletedStations()]).toEqual([]);
    expect(getCompletedActivities("infusion")).toEqual([]);
    expect(screen.queryByRole("button", { name: "Check undo step" })).toBeNull();
    random.mockRestore();
  });
  it("finishing the Infusion Lab opens Harvest but not later stations", () => {
    markStationComplete("apothecary");
    expect(isStationUnlocked("harvest")).toBe(false);
    markStationComplete("infusion");
    expect(isStationUnlocked("harvest")).toBe(true);
    expect(isStationUnlocked("seed-plots")).toBe(false);
  });
});

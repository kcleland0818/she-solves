import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import EquationTiles, { equationHasTwoSides, equationIsCorrect } from "./EquationTiles";

afterEach(cleanup);

const props = {
  heading: "Equation test",
  intro: "Build the equation.",
  known: 3,
  total: 8,
  ingredient: "lavender",
  skillLabel: "Master of the Scales",
};

describe("EquationTiles", () => {
  it("requires exactly one equals sign and an expression on both sides regardless of tile count", () => {
    for (const tiles of [[], ["x", "+", "3"], ["=", "x", "+", "3", "8"], ["x", "+", "3", "8", "="], ["x", "=", "=", "8"], ["x", "+", "=", "8"], ["x", "3", "=", "8"]]) {
      expect(equationHasTwoSides(tiles)).toBe(false);
      expect(equationIsCorrect(tiles, 3, 8)).toBe(false);
    }
    expect(equationHasTwoSides(["x", "=", "8"])).toBe(true);
    expect(equationIsCorrect(["x", "=", "8"], 3, 8)).toBe(false);
    expect(equationHasTwoSides(["8", "=", "x", "+", "3"])).toBe(true);
  });

  it("allows checking incomplete attempts without advancing and permits correction", () => {
    const onComplete = vi.fn();
    render(<EquationTiles {...props} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole("button", { name: "Check equation" }));
    expect(onComplete).not.toHaveBeenCalled();
    for (const tile of ["=", "x", "+", "3", "8"]) {
      fireEvent.click(screen.getByRole("button", { name: `Add ${tile} tile` }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Check equation" }));
    expect(screen.queryByRole("button", { name: /Finish lesson/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    for (const tile of ["8", "=", "x", "+", "3"]) {
      fireEvent.click(screen.getByRole("button", { name: `Add ${tile} tile` }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Check equation" }));
    fireEvent.click(screen.getByRole("button", { name: /Finish lesson/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("accepts equivalent arrangements of addition and equality", () => {
    expect(equationIsCorrect(["x", "+", "3", "=", "8"], 3, 8)).toBe(true);
    expect(equationIsCorrect(["3", "+", "x", "=", "8"], 3, 8)).toBe(true);
    expect(equationIsCorrect(["8", "=", "3", "+", "x"], 3, 8)).toBe(true);
    expect(equationIsCorrect(["x", "+", "4", "=", "8"], 3, 8)).toBe(false);
  });

  it("builds and solves the pictured equation with tiles", () => {
    const onComplete = vi.fn();
    render(<EquationTiles {...props} onComplete={onComplete} />);
    for (const tile of ["x", "+", "3", "=", "8"]) {
      fireEvent.click(screen.getByRole("button", { name: `Add ${tile} tile` }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Check equation" }));
    expect(screen.getByText(/x = 5, so the jar weighs 5/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Finish lesson/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

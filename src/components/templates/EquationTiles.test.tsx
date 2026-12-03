import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import EquationTiles, { equationIsCorrect } from "./EquationTiles";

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

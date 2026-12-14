import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import EquationTiles, { equationHasTwoSides, equationIsCorrect, scrambleEquationTiles } from "./EquationTiles";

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
  it("places keyboard focus on the heading when the exercise opens", () => {
    render(<EquationTiles {...props} onComplete={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Equation test" })).toHaveFocus();
  });

  it("scrambles all seven tiles without presenting the answer in reading order", () => {
    const expected = ["x", "+", "3", "=", "8", "−", "4"];
    const orders = [0, 0.25, 0.5, 0.75, 0.999].map((value) => scrambleEquationTiles(3, 8, () => value));
    for (const tiles of orders) {
      expect([...tiles].sort()).toEqual([...expected].sort());
      expect(equationIsCorrect(tiles.filter((tile) => tile !== "−" && tile !== "4"), 3, 8)).toBe(false);
    }
    expect(new Set(orders.map((tiles) => tiles.join(","))).size).toBeGreaterThan(1);
  });

  it("keeps the scrambled order steady through hints, tile removal, and clearing", () => {
    render(<EquationTiles {...props} onComplete={vi.fn()} />);
    const bank = within(screen.getByRole("group", { name: "Equation tile bank" }));
    const order = () => bank.getAllByRole("button").map((button) => button.getAttribute("aria-label"));
    const initial = order();
    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(order()).toEqual(initial);
    fireEvent.click(screen.getByRole("button", { name: "Add x tile" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove x tile from position 1" }));
    expect(order()).toEqual(initial);
    fireEvent.click(screen.getByRole("button", { name: "Add 3 tile" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(order()).toEqual(initial);
  });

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
    expect(screen.getByRole("button", { name: /Finish lesson/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /Finish lesson/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

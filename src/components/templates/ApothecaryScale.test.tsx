import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ApothecaryScale, { balanceState, sumWeights } from "./ApothecaryScale";

afterEach(cleanup);

const props = {
  heading: "Balance test",
  intro: "Add weights.",
  success: "Equal amounts.",
  skillLabel: "Equality",
  target: 6,
  weights: [1, 2, 4, 5],
};

describe("ApothecaryScale", () => {
  it("places keyboard focus on the heading when the exercise opens", () => {
    render(<ApothecaryScale {...props} mode="known" onComplete={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Balance test" })).toHaveFocus();
  });

  it("describes which side is heavier", () => {
    expect(balanceState(6, 4)).toBe("left");
    expect(balanceState(6, 8)).toBe("right");
    expect(balanceState(6, 6)).toBe("level");
    expect(sumWeights([1, 2, 4])).toBe(7);
  });

  it("gives a retry hint without completing an unbalanced attempt", () => {
    render(<ApothecaryScale {...props} mode="known" onComplete={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Add 5 weight/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check the balance" }));
    expect(screen.getByText(/Add a weight to the right pan/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continue/ })).not.toBeInTheDocument();
  });

  it("accepts a balanced combination and reports one solved round", () => {
    const onComplete = vi.fn();
    const onSolved = vi.fn();
    render(<ApothecaryScale {...props} mode="known" onComplete={onComplete} onSolved={onSolved} />);
    fireEvent.click(screen.getByRole("button", { name: /Add 2 weight/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add 4 weight/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check the balance" }));
    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/2 \+ 4 = 6/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("supports arrow keys and removing weights", () => {
    render(<ApothecaryScale {...props} mode="known" onComplete={vi.fn()} />);
    const add = screen.getByRole("button", { name: /Add 2 weight/ });
    fireEvent.keyDown(add, { key: "ArrowRight" });
    const remove = screen.getByRole("button", { name: /Remove 2 weight/ });
    expect(remove).toBeInTheDocument();
    fireEvent.keyDown(remove, { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: /Add 2 weight/ })).toBeInTheDocument();
  });

  it("returns a weight by tapping its scale visual without solving the round", () => {
    const onSolved = vi.fn();
    render(<ApothecaryScale {...props} mode="known" onComplete={vi.fn()} onSolved={onSolved} />);
    fireEvent.click(screen.getByRole("button", { name: /Add 2 weight/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add 4 weight/ }));
    const visual = screen.getByRole("button", { name: /Remove 2 weight/ });
    expect(visual.closest("svg")).not.toBeNull();
    fireEvent.click(visual);
    expect(screen.getByRole("button", { name: /Add 2 weight/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Balance scale\..*Right pan 4 weight/ })).toBeInTheDocument();
    expect(onSolved).not.toHaveBeenCalled();
  });

  it("brings each hint into keyboard focus without solving, including repeated requests", () => {
    const onSolved = vi.fn();
    render(<ApothecaryScale {...props} mode="known" onComplete={vi.fn()} onSolved={onSolved} />);
    const hint = screen.getByRole("button", { name: "Hint" });
    fireEvent.click(hint);
    const response = screen.getByRole("region", { name: /Rowan/ });
    expect(response).toHaveFocus();
    hint.focus();
    fireEvent.click(hint);
    expect(response).toHaveFocus();
    expect(onSolved).not.toHaveBeenCalled();
  });

  it("brings an unbalanced check into focus and keeps retries available", () => {
    const onSolved = vi.fn();
    render(<ApothecaryScale {...props} mode="mystery" onComplete={vi.fn()} onSolved={onSolved} />);
    fireEvent.click(screen.getByRole("button", { name: "Check the balance" }));
    expect(screen.getByRole("region", { name: /Not balanced/ })).toHaveFocus();
    expect(screen.getByRole("button", { name: /Add 2 weight/ })).toBeEnabled();
    expect(onSolved).not.toHaveBeenCalled();
  });
});

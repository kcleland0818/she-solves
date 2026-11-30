import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PredictionSimulator, { expectedWins } from "./PredictionSimulator";
import data from "@/content/arcade/scene3.json";

beforeEach(() => vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("explores probabilities without random play or completing the activity", () => {
  const onComplete = vi.fn();
  render(<PredictionSimulator {...data} onComplete={onComplete} />);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(screen.getAllByText("Bear", { exact: true })).toHaveLength(2);
  expect(screen.queryByText(/actual wins/i)).not.toBeInTheDocument();
  expect(onComplete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Try the Challenge/ }));
  expect(screen.getByRole("textbox")).toHaveValue("");
  expect(screen.getByRole("textbox")).toHaveFocus();
  expect(expectedWins(data.machines[0])).toBe(5);
});

it("changing discovery contents updates the probability from zero bears to four bears", () => {
  render(<PredictionSimulator {...data} onComplete={() => {}} />);
  fireEvent.keyDown(screen.getByRole("slider"), { key: "End" });
  expect(screen.getAllByText("Bear", { exact: true })).toHaveLength(4);
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowLeft" });
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "3 bears and 1 rabbit");
  fireEvent.keyDown(screen.getByRole("slider"), { key: "Home" });
  expect(screen.queryByText("Bear", { exact: true })).not.toBeInTheDocument();
  expect(screen.getAllByText("Rabbit", { exact: true })).toHaveLength(4);
});

it("correct forecasts advance directly without a random-play step", () => {
  const onComplete = vi.fn();
  render(<PredictionSimulator {...data} onComplete={onComplete} />);
  fireEvent.click(screen.getByRole("button", { name: /Try the Challenge/ }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "4" } });
  fireEvent.click(screen.getByRole("button", { name: "Check" }));
  expect(screen.queryByRole("button", { name: /Next machine/ })).not.toBeInTheDocument();
  for (const [idx, machine] of data.machines.entries()) {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: String(expectedWins(machine)) } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(onComplete).not.toHaveBeenCalled();
    const advanceButton = screen.getByRole("button", { name: idx === 0 ? /Next machine/ : /Finish/ });
    expect(advanceButton).toHaveFocus();
    fireEvent.click(advanceButton);
    if (idx === 0) expect(screen.getByRole("textbox")).toHaveFocus();
  }
  expect(onComplete).toHaveBeenCalledTimes(1);
});
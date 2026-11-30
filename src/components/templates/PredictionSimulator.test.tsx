import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PredictionSimulator, { expectedWins, simulatePlays } from "./PredictionSimulator";
import data from "@/content/arcade/scene3.json";

beforeEach(() => vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("explores with replacement before forecasting without completing the activity", () => {
  const onComplete = vi.fn();
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(0.9);
  render(<PredictionSimulator {...data} onComplete={onComplete} />);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Try one grab/ }));
  fireEvent.click(screen.getByRole("button", { name: /Try one grab/ }));
  expect(screen.getByText("1 bears in 2 grabs")).toBeInTheDocument();
  expect(screen.getAllByText("Bear", { exact: true })).toHaveLength(2);
  expect(onComplete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Try the Challenge/ }));
  expect(screen.getByRole("textbox")).toHaveValue("");
  expect(expectedWins(data.machines[0])).toBe(5);
});

it("changing discovery contents resets observations and makes all-bear grabs certain", () => {
  render(<PredictionSimulator {...data} onComplete={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: /Try one grab/ }));
  fireEvent.keyDown(screen.getByRole("slider"), { key: "End" });
  expect(screen.getByText("0 bears in 0 grabs")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Try one grab/ }));
  expect(screen.getByText("1 bears in 1 grabs")).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole("slider"), { key: "Home" });
  fireEvent.click(screen.getByRole("button", { name: /Try one grab/ }));
  expect(screen.getByText("0 bears in 1 grabs")).toBeInTheDocument();
});

it("keeps both forecast challenges and completion gated on correct predictions and simulated plays", () => {
  const onComplete = vi.fn();
  render(<PredictionSimulator {...data} onComplete={onComplete} />);
  fireEvent.click(screen.getByRole("button", { name: /Try the Challenge/ }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "4" } });
  fireEvent.click(screen.getByRole("button", { name: "Check" }));
  expect(screen.queryByRole("button", { name: /Play 20 times/ })).not.toBeInTheDocument();
  for (const [idx, machine] of data.machines.entries()) {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: String(expectedWins(machine)) } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`Play ${machine.plays} times`) }));
    expect(screen.getByText("Actually won").nextElementSibling).toHaveTextContent(String(simulatePlays(machine)));
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: idx === 0 ? /Next machine/ : /Finish/ }));
  }
  expect(onComplete).toHaveBeenCalledTimes(1);
});
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import InteractiveCoin from "./InteractiveCoin";
import LikelihoodScale from "./templates/LikelihoodScale";
import lesson from "@/content/arcade/scene2.json";
import type { LikelihoodEvent } from "./templates/LikelihoodScale";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("gives heads and tails equal halves of the random range and instant reduced-motion results", () => {
  localStorage.setItem("shesolves:reduce-motion", "on");
  vi.spyOn(Math, "random").mockReturnValueOnce(0.499).mockReturnValueOnce(0.5);
  render(<InteractiveCoin />);
  fireEvent.click(screen.getByRole("button", { name: "Flip coin" }));
  expect(screen.getByRole("status")).toHaveTextContent("Flip 1: Heads!");
  fireEvent.click(screen.getByRole("button", { name: "Flip coin" }));
  expect(screen.getByRole("status")).toHaveTextContent("Flip 2: Tails!");
  expect(screen.getByRole("status")).toHaveTextContent("1 heads · 1 tails · 2 flips");
});

it("reveals one result after each animation and prevents overlapping flips", () => {
  vi.useFakeTimers();
  render(<InteractiveCoin />);
  const button = screen.getByRole("button", { name: "Flip coin" });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(button).toBeDisabled();
  expect(screen.getByRole("status")).toHaveTextContent("0 flips");
  act(() => vi.advanceTimersByTime(900));
  expect(button).toBeEnabled();
  expect(screen.getByRole("status")).toHaveTextContent("Flip 1:");
});

it("coin exploration and wrong answers do not solve Lucy's question; even chance counts once", () => {
  localStorage.setItem("shesolves:reduce-motion", "on");
  const onSolved = vi.fn();
  const event = lesson.events.find(event => "flipCoin" in event);
  expect(event).toBeDefined();
  if (!event) throw new Error("Coin question missing");
  render(<LikelihoodScale events={[event as LikelihoodEvent]} bags={[]} heading="Coin" intro="Try a flip" skillLabel="Likelihood" onSolved={onSolved} onComplete={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Flip coin" }));
  fireEvent.click(screen.getByRole("button", { name: "Flip coin" }));
  fireEvent.click(screen.getByRole("button", { name: "Certain" }));
  expect(onSolved).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Even chance" }));
  fireEvent.click(screen.getByRole("button", { name: "Even chance" }));
  expect(onSolved).toHaveBeenCalledTimes(1);
});
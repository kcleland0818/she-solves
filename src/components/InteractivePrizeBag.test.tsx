import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import InteractivePrizeBag from "./InteractivePrizeBag";

const bag = { label: "Bag A", prizes: 3, total: 4, prizeName: "golden tickets" };

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

it("shows the drawn token immediately when motion is reduced", () => {
  localStorage.setItem("shesolves:reduce-motion", "on");
  render(<InteractivePrizeBag bag={bag} />);
  fireEvent.click(screen.getByRole("button", { name: "Pick from Bag A" }));
  expect(screen.getByText(/prize token/i)).toBeInTheDocument();
  expect(screen.getByText(/prizes in 1 draws/)).toBeInTheDocument();
  expect(screen.queryByText("Reaching in…")).not.toBeInTheDocument();
  expect(document.querySelector(".token-rise")).toBeNull();
});

it("reaches into the bag, reveals the token, then settles with the result", () => {
  vi.useFakeTimers();
  localStorage.setItem("shesolves:reduce-motion", "off");
  render(<InteractivePrizeBag bag={bag} />);
  fireEvent.click(screen.getByRole("button", { name: "Pick from Bag A" }));

  expect(screen.getByText("Reaching in…")).toBeInTheDocument();
  expect(document.querySelector(".bag-shake")).not.toBeNull();
  expect(document.querySelector(".token-rise")).toBeNull();

  act(() => vi.advanceTimersByTime(620));
  expect(screen.queryByText("Reaching in…")).not.toBeInTheDocument();
  expect(document.querySelector(".token-rise")).not.toBeNull();

  act(() => vi.advanceTimersByTime(840));
  expect(document.querySelector(".token-rise")).toBeNull();
  expect(screen.getByText(/prize token/i)).toBeInTheDocument();
  expect(screen.getByText(/prizes in 1 draws/)).toBeInTheDocument();
});

it("keeps drawing without counting as a solved answer", () => {
  localStorage.setItem("shesolves:reduce-motion", "on");
  render(<InteractivePrizeBag bag={bag} />);
  const pick = screen.getByRole("button", { name: "Pick from Bag A" });
  fireEvent.click(pick);
  fireEvent.click(pick);
  fireEvent.click(pick);
  expect(screen.getByText(/prizes in 3 draws/)).toBeInTheDocument();
  expect(screen.getByText("Draw 3 · Returned to bag")).toBeInTheDocument();
});

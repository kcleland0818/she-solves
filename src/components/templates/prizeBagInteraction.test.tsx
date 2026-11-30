import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import LikelihoodScale from "./LikelihoodScale";

afterEach(cleanup);

it("exploration and wrong guesses do not solve a bag; a correct comparison counts once", () => {
  const onSolved = vi.fn();
  render(<LikelihoodScale bags={[{ prizeName: "golden tickets", bags: [{ label: "Bag A", prizes: 3, total: 4 }, { label: "Bag B", prizes: 5, total: 10 }], answer: 0 }]} heading="Bags" intro="Compare" skillLabel="Likelihood" onSolved={onSolved} onComplete={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Pick from Bag A" }));
  fireEvent.click(screen.getByRole("button", { name: "Pick from Bag B" }));
  expect(onSolved).toHaveBeenCalledTimes(0);
  fireEvent.click(screen.getByRole("button", { name: /^Choose Bag B/ }));
  expect(onSolved).toHaveBeenCalledTimes(0);
  const correct = screen.getByRole("button", { name: /^Choose Bag A/ });
  fireEvent.click(correct);
  fireEvent.click(correct);
  expect(onSolved).toHaveBeenCalledTimes(1);
});
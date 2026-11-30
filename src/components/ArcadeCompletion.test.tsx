import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ArcadeCompletion from "./ArcadeCompletion";

afterEach(cleanup);

it("moves focus to the wrap-up heading without adding another main landmark", () => {
  render(<ArcadeCompletion onRestart={() => {}} />);

  const heading = screen.getByRole("heading", { name: "Jackpot, Booth Boss!" });
  expect(heading).toHaveFocus();
  expect(screen.queryByRole("main")).not.toBeInTheDocument();
});

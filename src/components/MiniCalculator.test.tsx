import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import MiniCalculator from "./MiniCalculator";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("MiniCalculator accessibility", () => {
  it("moves focus into the calculator and returns it to the opener on Escape", async () => {
    render(<MiniCalculator />);
    const opener = screen.getByRole("button", { name: /Open calculator/ });
    fireEvent.click(opener);
    expect(screen.getByRole("button", { name: "Close calculator" })).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.getByRole("button", { name: /Open calculator/ })).toHaveFocus());
  });
});

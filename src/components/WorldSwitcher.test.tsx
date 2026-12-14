import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import WorldSwitcher from "./WorldSwitcher";
import type { World } from "@/lib/world";

afterEach(cleanup);

const RemountingWorlds = () => {
  const [world, setWorld] = useState<World>("greenhouse");
  const switcher = <WorldSwitcher world={world} onChange={setWorld} />;
  return world === "town" ? <section>{switcher}</section> : <main>{switcher}</main>;
};

describe("WorldSwitcher accessibility", () => {
  it("keeps keyboard focus on the selected world across a layout remount", async () => {
    render(<RemountingWorlds />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "The Alchemist's Greenhouse" }), { key: "ArrowLeft" });
    const city = await screen.findByRole("radio", { name: "SheSolves City" });
    await waitFor(() => expect(city).toHaveFocus());
    fireEvent.keyDown(city, { key: "ArrowRight" });
    const greenhouse = await screen.findByRole("radio", { name: "The Alchemist's Greenhouse" });
    await waitFor(() => expect(greenhouse).toHaveFocus());
    expect(greenhouse).toHaveAttribute("aria-checked", "true");
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import { isStationUnlocked, markStationComplete, getCompletedStations } from "./greenhouseProgress";

describe("greenhouse station unlocking", () => {
  beforeEach(() => window.localStorage.clear());

  it("only the first station is open at the start", () => {
    expect(isStationUnlocked("apothecary")).toBe(true);
    expect(isStationUnlocked("infusion")).toBe(false);
    expect(isStationUnlocked("tea-market")).toBe(false);
  });

  it("finishing a station opens only the next one", () => {
    markStationComplete("apothecary");
    expect(isStationUnlocked("infusion")).toBe(true);
    expect(isStationUnlocked("harvest")).toBe(false);
  });

  it("ignores unknown saved ids", () => {
    window.localStorage.setItem("shesolves:greenhouse:completed", JSON.stringify(["bogus", "apothecary"]));
    expect([...getCompletedStations()]).toEqual(["apothecary"]);
  });
});

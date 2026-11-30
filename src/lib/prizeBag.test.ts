import { describe, expect, it } from "vitest";
import { drawPrizeToken } from "./prizeBag";

describe("prize-bag exploration", () => {
  it("draws exactly 3 prize outcomes among the 4 equally possible tokens", () => {
    const bag = { label: "Bag A", prizes: 3, total: 4 };
    expect([0, 0.25, 0.5, 0.75].map((value) => drawPrizeToken(bag, () => value))).toEqual([true, true, true, false]);
  });
  it("returns each token so repeated draws keep the original bag contents", () => {
    const bag = { label: "Bag A", prizes: 1, total: 10 };
    expect(Array.from({ length: 20 }, () => drawPrizeToken(bag, () => 0))).toEqual(Array(20).fill(true));
    expect(bag).toEqual({ label: "Bag A", prizes: 1, total: 10 });
  });
  it("never draws an absent prize", () => {
    expect(drawPrizeToken({ label: "Bag", prizes: 0, total: 6 }, () => 0)).toBe(false);
  });
  it("always draws a prize when every token is a prize", () => {
    expect(drawPrizeToken({ label: "Bag", prizes: 6, total: 6 }, () => 0.999)).toBe(true);
  });
});
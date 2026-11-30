// Which world the learner is exploring. Persisted per device.
export type World = "town" | "greenhouse";
export const WORLDS: World[] = ["town", "greenhouse"];
export const WORLD_LABELS: Record<World, string> = {
  town: "🏙️\nSheSolves City",
  greenhouse: "The Alchemist's Greenhouse",
};
const KEY = "shesolves:world";

export const getStoredWorld = (): World => {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "greenhouse" ? "greenhouse" : "town";
  } catch {
    return "town";
  }
};

export const setStoredWorld = (w: World): void => {
  try {
    window.localStorage.setItem(KEY, w);
  } catch {
    // ignore
  }
};

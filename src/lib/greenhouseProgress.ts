// Greenhouse progress is separate from SheSolves Town progress (progress.ts).
import { STATIONS, type StationId } from "@/content/greenhouse/stations";

const KEY = "shesolves:greenhouse:completed";

export const getCompletedStations = (): Set<StationId> => {
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    const valid = new Set(STATIONS.map((s) => s.id));
    return new Set(Array.isArray(arr) ? arr.filter((x): x is StationId => valid.has(x)) : []);
  } catch {
    return new Set();
  }
};

export const markStationComplete = (id: StationId): void => {
  const done = getCompletedStations();
  done.add(id);
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...done]));
  } catch {
    // ignore
  }
};

export const isStationUnlocked = (id: StationId, completed: Set<StationId> = getCompletedStations()): boolean => {
  const station = STATIONS.find((s) => s.id === id);
  if (!station) return false;
  return station.prerequisite === null || completed.has(station.prerequisite);
};

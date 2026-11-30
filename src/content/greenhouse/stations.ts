export type StationId = "apothecary" | "infusion" | "harvest" | "seed-plots" | "tea-market";

export interface Station {
  id: StationId;
  title: string;
  topic: string;
  icon: string;
  /** Station that must be finished first; null for the first station. */
  prerequisite: StationId | null;
}

export const STATIONS: Station[] = [
  { id: "apothecary", title: "The Balanced Apothecary", topic: "One-step equations", icon: "⚖️", prerequisite: null },
  { id: "infusion", title: "The Infusion Lab", topic: "Undoing steps", icon: "🧪", prerequisite: "apothecary" },
  { id: "harvest", title: "The Harvest Benches", topic: "Combining like terms", icon: "🧺", prerequisite: "infusion" },
  { id: "seed-plots", title: "The Seed Plots", topic: "The distributive property", icon: "🌱", prerequisite: "harvest" },
  { id: "tea-market", title: "The Tea Tin Market", topic: "Two-step equations", icon: "🫖", prerequisite: "seed-plots" },
];

export const getStation = (id: StationId) => STATIONS.find((s) => s.id === id)!;

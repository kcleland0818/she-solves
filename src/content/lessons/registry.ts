import { lazy, type LazyExoticComponent, type ComponentType } from "react";

// Single registry: lesson JSON references components by string id; the runner
// looks them up here. Adding a new component = one entry below.
export const COMPONENTS = {
  // Smoothie
  WelcomeScreen: lazy(() => import("@/components/WelcomeScreen")),
  Scene1Ratios: lazy(() => import("@/components/Scene1Ratios")),
  Scene2Percentages: lazy(() => import("@/components/Scene2Percentages")),
  Scene3Discounts: lazy(() => import("@/components/Scene3Discounts")),
  CompletionScreen: lazy(() => import("@/components/CompletionScreen")),
  SmoothiePractice: lazy(() => import("@/components/SmoothiePractice")),

  // Bakery
  BakeryWelcome: lazy(() => import("@/components/BakeryWelcome")),
  BakeryScene1: lazy(() => import("@/components/BakeryScene1")),
  BakeryScene2: lazy(() => import("@/components/BakeryScene2")),
  BakeryScene3: lazy(() => import("@/components/BakeryScene3")),
  BakeryCompletion: lazy(() => import("@/components/BakeryCompletion")),
  BakeryPractice: lazy(() => import("@/components/BakeryPractice")),

  // Bookstore
  BookstoreWelcome: lazy(() => import("@/components/BookstoreWelcome")),
  BookstoreScene1: lazy(() => import("@/components/BookstoreScene1")),
  BookstoreScene2: lazy(() => import("@/components/BookstoreScene2")),
  BookstoreScene3: lazy(() => import("@/components/BookstoreScene3")),
  BookstoreCompletion: lazy(() => import("@/components/BookstoreCompletion")),
  BookstorePractice: lazy(() => import("@/components/BookstorePractice")),

  // Arcade
  ArcadeWelcome: lazy(() => import("@/components/ArcadeWelcome")),
  ArcadeScene1: lazy(() => import("@/components/ArcadeScene1")),
  ArcadeScene2: lazy(() => import("@/components/ArcadeScene2")),
  ArcadeScene3: lazy(() => import("@/components/ArcadeScene3")),
  ArcadeCompletion: lazy(() => import("@/components/ArcadeCompletion")),
  ArcadePractice: lazy(() => import("@/components/ArcadePractice")),

  // Alchemist's Greenhouse
  ApothecaryWelcome: lazy(() => import("@/components/ApothecaryWelcome")),
  ApothecaryScene1: lazy(() => import("@/components/ApothecaryScene1")),
  ApothecaryScene2: lazy(() => import("@/components/ApothecaryScene2")),
  ApothecaryScene3: lazy(() => import("@/components/ApothecaryScene3")),
  ApothecaryCompletion: lazy(() => import("@/components/ApothecaryCompletion")),
  ApothecaryPractice: lazy(() => import("@/components/ApothecaryPractice")),
  InfusionWelcome: lazy(() => import("@/components/InfusionWelcome")),
  InfusionScene1: lazy(() => import("@/components/InfusionScene1")),
  InfusionScene2: lazy(() => import("@/components/InfusionScene2")),
  InfusionScene3: lazy(() => import("@/components/InfusionScene3")),
  InfusionCompletion: lazy(() => import("@/components/InfusionCompletion")),
  InfusionPractice: lazy(() => import("@/components/InfusionPractice")),

} as const satisfies Record<string, LazyExoticComponent<ComponentType<any>>>;

export type ComponentId = keyof typeof COMPONENTS;

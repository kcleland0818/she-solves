import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import LessonRunner, { type RunnerStage } from "./LessonRunner";
import arcadeLesson from "@/content/lessons/arcade.json";
import type { Lesson } from "@/content/lessons/types";

const lesson = arcadeLesson as Lesson;

afterEach(cleanup);

const renderAt = (stage: RunnerStage, onExit = vi.fn()) => {
  render(
    <LessonRunner
      lesson={lesson}
      initialStage={stage}
      onStageChange={() => {}}
      onExit={onExit}
    />,
  );
  return onExit;
};

const exitButton = () =>
  screen.getByRole("button", { name: "Leave shop and return to town map" });

it("offers a map exit on the shop intro so a learner can leave before starting", () => {
  const onExit = renderAt({ kind: "welcome" });

  fireEvent.click(exitButton());

  expect(
    screen.getByText(
      "You haven't started this shop yet. You can open it again anytime from the map.",
    ),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Back to map" }));
  expect(onExit).toHaveBeenCalledTimes(1);
});

it("offers a map exit during practice mode", () => {
  const onExit = renderAt({ kind: "practice" });

  fireEvent.click(exitButton());

  expect(
    screen.getByText(
      "Your practice rounds are saved. You can come back and practice again anytime.",
    ),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Back to map" }));
  expect(onExit).toHaveBeenCalledTimes(1);
});

it("keeps the map exit on activity scenes", () => {
  renderAt({ kind: "activity", idx: 0 });
  expect(exitButton()).toBeInTheDocument();
});

it("does not duplicate the exit on the wrap-up screen, which has its own Back to Town", () => {
  renderAt({ kind: "complete" });
  expect(
    screen.queryByRole("button", { name: "Leave shop and return to town map" }),
  ).not.toBeInTheDocument();
});

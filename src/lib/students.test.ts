import { beforeEach, describe, expect, it } from "vitest";
import { addStudent, getActiveStudent, setActiveStudent, studentKey } from "./students";
import { getCompletedActivities, getPracticeRounds, markActivityCompleted, markPracticeRound } from "./progress";
import { firstUnfinishedActivity, isLessonInProgress } from "./resume";
import bakery from "@/content/lessons/bakery.json";
import type { Lesson } from "@/content/lessons/types";

describe("student progress", () => {
  beforeEach(() => localStorage.clear());

  it("keeps earlier saved progress with the first student", () => {
    localStorage.setItem("shesolves:practice", JSON.stringify({ bakery: 3 }));
    expect(getActiveStudent().name).toBe("Student 1");
    expect(getPracticeRounds("bakery")).toBe(3);
  });

  it("saves each student's lessons and practice separately", () => {
    markPracticeRound("bakery");
    const mia = addStudent("Mia")!;
    expect(getActiveStudent().id).toBe(mia.id);
    expect(getPracticeRounds("bakery")).toBe(0);
    markActivityCompleted("bakery", "scene1");
    setActiveStudent("default");
    expect(getPracticeRounds("bakery")).toBe(1);
    expect(getCompletedActivities("bakery")).toEqual([]);
    expect(studentKey("x", mia.id)).not.toBe("x");
  });

  it("rejects blank and duplicate names", () => {
    expect(addStudent("  ")).toBeNull();
    expect(addStudent("student 1")).toBeNull();
  });

  it("resumes at the first unfinished activity", () => {
    const lesson = bakery as Lesson;
    expect(isLessonInProgress(lesson, false)).toBe(false);
    markActivityCompleted("bakery", "scene1");
    expect(firstUnfinishedActivity(lesson)).toBe(1);
    expect(isLessonInProgress(lesson, false)).toBe(true);
    expect(isLessonInProgress(lesson, true)).toBe(false);
  });
});

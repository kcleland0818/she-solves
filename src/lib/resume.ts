import type { Lesson } from "@/content/lessons/types";
import { getCompletedActivities } from "@/lib/progress";

/** Index of the first activity the student hasn't finished, or null when none are left. */
export const firstUnfinishedActivity = (lesson: Lesson): number | null => {
  const done = getCompletedActivities(lesson.id);
  const idx = lesson.activities.findIndex((a) => !done.includes(a.id));
  return idx === -1 ? null : idx;
};

/** A lesson is resumable when it's started but not finished. */
export const isLessonInProgress = (lesson: Lesson, finished: boolean): boolean => {
  if (finished) return false;
  const idx = firstUnfinishedActivity(lesson);
  return idx !== null && idx > 0;
};

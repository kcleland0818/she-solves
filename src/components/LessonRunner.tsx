import { Suspense, useEffect, useMemo, useState, createElement, type ReactNode } from "react";
import { Map } from "lucide-react";
import ProgressBar from "@/components/ProgressBar";
import SceneErrorBoundary from "@/components/SceneErrorBoundary";
import MiniCalculator from "@/components/MiniCalculator";
import KeyboardShortcutsHint from "@/components/KeyboardShortcutsHint";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { COMPONENTS } from "@/content/lessons/registry";
import type { Lesson } from "@/content/lessons/types";
import { validateLesson, type LessonValidationIssue } from "@/content/lessons/validate";
import { markShopCompleted, markActivityCompleted } from "@/lib/progress";

export type RunnerStage =
  | { kind: "welcome" }
  | { kind: "activity"; idx: number }
  | { kind: "complete" }
  | { kind: "practice" };

interface LessonRunnerProps {
  lesson: Lesson;
  onExit: () => void;
  initialStage?: RunnerStage;
  onStageChange?: (stage: RunnerStage) => void;
  /** Greenhouse supplies its own sequential station progress instead of Town progress. */
  onLessonComplete?: () => void;
  exitDestination?: "town map" | "garden map";
  topSlot?: ReactNode;
}

const Fallback = () => (
  <div className="min-h-[40vh] flex items-center justify-center" aria-busy="true" aria-live="polite">
    <div className="flex flex-col items-center gap-2 text-muted-foreground">
      <div className="w-8 h-8 rounded-full border-2 border-muted border-t-primary animate-spin" aria-hidden="true" />
      <span className="text-sm">Loading…</span>
    </div>
  </div>
);

interface MissingStageFallbackProps {
  title?: string;
  description?: string;
  onRetry: () => void;
  onExit: () => void;
}

const MissingStageFallback = ({
  title = "This scene isn't available",
  description = "We couldn't find the next step for this shop. You can restart the shop or head back to the map.",
  onRetry,
  onExit,
}: MissingStageFallbackProps) => (
  <div
    className="min-h-[40vh] flex items-center justify-center animate-fade-in"
    role="alert"
    aria-live="polite"
  >
    <div className="max-w-md w-full bg-card border border-border rounded-2xl p-6 shadow-sm text-center flex flex-col gap-3">
      <div className="text-4xl" aria-hidden="true">🗺️</div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="flex gap-2 justify-center flex-wrap pt-1">
        <Button type="button" onClick={onRetry}>Restart shop</Button>
        <Button type="button" variant="outline" onClick={onExit}>Back to map</Button>
      </div>
    </div>
  </div>
);

const InvalidLessonView = ({
  lessonName,
  issues,
  onExit,
}: {
  lessonName?: string;
  issues: LessonValidationIssue[];
  onExit: () => void;
}) => (
  <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-background">
    <div
      role="alert"
      aria-live="assertive"
      className="max-w-md w-full bg-card border border-border rounded-2xl p-6 shadow-sm text-center flex flex-col gap-3"
    >
      <div className="text-4xl" aria-hidden="true">🧩</div>
      <h2 className="text-xl font-bold">This shop needs a fix</h2>
      <p className="text-sm text-muted-foreground">
        {lessonName ? `"${lessonName}"` : "This lesson"} can't be loaded because its setup is incomplete.
      </p>
      <ul className="text-left text-xs bg-muted/50 rounded-md p-3 list-disc pl-5 space-y-1 max-h-40 overflow-auto">
        {issues.map((issue, i) => (
          <li key={i}>
            <span className="font-mono">{issue.path}</span>: {issue.message}
          </li>
        ))}
      </ul>
      <div className="pt-1">
        <Button type="button" onClick={onExit}>Back to map</Button>
      </div>
    </div>
  </div>
);

const LEAVE_SHOP_COPY: Record<RunnerStage["kind"], string> = {
  welcome:
    "You haven't started this shop yet. You can open it again anytime from the map.",
  activity:
    "Your progress on this scene won't be saved. You can come back and start the shop again anytime.",
  practice:
    "Your practice rounds are saved. You can come back and practice again anytime.",
  complete:
    "Your progress is saved. You can come back and start the shop again anytime.",
};

const GARDEN_LEAVE_COPY: Record<RunnerStage["kind"], string> = {
  welcome: "You haven't started this lesson yet. You can open it again anytime from the garden map.",
  activity: "Your progress on this scene won't be saved. You can come back and start the lesson again anytime.",
  practice: "Your practice rounds are saved. You can come back and practice again anytime.",
  complete: "Your station progress is saved. You can revisit the lesson anytime.",
};

const ExitToMapButton = ({
  stageKind,
  onExit,
  destination = "town map",
}: {
  stageKind: RunnerStage["kind"];
  onExit: () => void;
  destination?: "town map" | "garden map";
}) => {
  const garden = destination === "garden map";
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="shrink-0 text-xs min-h-11 min-w-11 px-3 gap-1"
          aria-label={`Leave ${garden ? "lesson" : "shop"} and return to ${destination}`}
        >
          <Map className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Map</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave this {garden ? "lesson" : "shop"}?</AlertDialogTitle>
          <AlertDialogDescription>
            {(garden ? GARDEN_LEAVE_COPY : LEAVE_SHOP_COPY)[stageKind]}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-12 min-h-12">Keep going</AlertDialogCancel>
          <AlertDialogAction className="h-12 min-h-12" onClick={onExit}>Back to map</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const LessonRunner = ({
  lesson,
  onExit,
  initialStage,
  onStageChange,
  onLessonComplete,
  exitDestination = "town map",
  topSlot,
}: LessonRunnerProps) => {
  const validation = useMemo(() => validateLesson(lesson), [lesson]);

  const [stage, setStage] = useState<RunnerStage>(initialStage ?? { kind: "welcome" });

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  useEffect(() => {
    if (!validation.valid) {
      // eslint-disable-next-line no-console
      console.error(
        `[LessonRunner] Invalid lesson "${lesson?.id ?? "?"}":`,
        validation.issues,
      );
    }
  }, [validation, lesson?.id]);

  if (!validation.valid) {
    return (
      <InvalidLessonView
        lessonName={lesson?.shopName}
        issues={validation.issues}
        onExit={onExit}
      />
    );
  }

  const isWelcome = stage.kind === "welcome";
  const showProgress = stage.kind === "activity";
  // Wrap-up screens already carry their own "Back to Town" button, so the
  // persistent exit only needs to cover the stages that don't.
  const showExit = stage.kind !== "complete";
  const bg = isWelcome ? lesson.bgClass : "bg-background";

  const advance = () => {
    if (stage.kind !== "activity") return;
    const next = stage.idx + 1;
    if (next >= lesson.activities.length) {
      if (onLessonComplete) onLessonComplete();
      else markShopCompleted(lesson.id);
      setStage({ kind: "complete" });
    } else {
      setStage({ kind: "activity", idx: next });
    }
  };

  const handleActivityComplete = () => {
    if (stage.kind !== "activity") return;
    markActivityCompleted(lesson.id, lesson.activities[stage.idx].id);
    advance();
  };

  const replayScene = (sceneId: string) => {
    const idx = lesson.activities.findIndex((a) => a.id === sceneId);
    if (idx >= 0) setStage({ kind: "activity", idx });
  };

  const resetToWelcome = () => setStage({ kind: "welcome" });

  const renderStage = () => {
    if (stage.kind === "welcome") {
      const Welcome = COMPONENTS[lesson.welcome];
      if (!Welcome) {
        return (
          <MissingStageFallback
            description="This shop's intro is missing. Head back to the map and try another shop."
            onRetry={resetToWelcome}
            onExit={onExit}
          />
        );
      }
      return createElement(Welcome as any, {
        onStart: () => setStage({ kind: "activity", idx: 0 }),
      });
    }
    if (stage.kind === "activity") {
      const activity = lesson.activities[stage.idx];
      if (!activity) {
        return (
          <MissingStageFallback
            title="This scene isn't available"
            description="We couldn't find this step anymore. Restart the shop to pick up from the beginning."
            onRetry={resetToWelcome}
            onExit={onExit}
          />
        );
      }
      const Activity = COMPONENTS[activity.component];
      if (!Activity) {
        return (
          <MissingStageFallback
            title="This scene isn't available"
            description="This activity is missing right now. Try restarting the shop or head back to the map."
            onRetry={resetToWelcome}
            onExit={onExit}
          />
        );
      }
      return createElement(Activity as any, { onComplete: handleActivityComplete });
    }
    if (stage.kind === "practice") {
      const Practice = lesson.practice ? COMPONENTS[lesson.practice] : undefined;
      if (!Practice) {
        return (
          <MissingStageFallback
            title="Practice isn't available"
            description="This shop doesn't have a practice mode yet. Head back to the wrap-up or the map."
            onRetry={() => setStage({ kind: "complete" })}
            onExit={onExit}
          />
        );
      }
      return createElement(Practice as any, {
        onExitPractice: () => setStage({ kind: "complete" }),
      });
    }
    const Completion = COMPONENTS[lesson.completion];
    if (!Completion) {
      return (
        <MissingStageFallback
          title="Nice work!"
          description="We couldn't load the wrap-up screen. Your progress is saved — head back to the map to keep exploring."
          onRetry={resetToWelcome}
          onExit={onExit}
        />
      );
    }
    return createElement(Completion as any, {
      onRestart: onExit,
      onReplayScene: replayScene,
      onPractice: lesson.practice ? () => setStage({ kind: "practice" }) : undefined,
    });
  };

  return (
    <div className={`min-h-screen flex flex-col px-[16px] py-5 md:py-6 ${bg}`}>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      {topSlot && <header className="mx-auto mb-3 w-full max-w-2xl">{topSlot}</header>}
      <main
        id="main-content"
        tabIndex={-1}
        className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center focus:outline-none"
        aria-label={`${lesson.shopName} activity`}
      >
        <h1 className="sr-only">{lesson.shopName}</h1>
        {showExit && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <ExitToMapButton stageKind={stage.kind} onExit={onExit} destination={exitDestination} />
            {showProgress && (
              <>
                <div className="min-w-[180px] flex-1">
                  <ProgressBar
                    currentScene={stage.kind === "activity" ? stage.idx : 0}
                    totalScenes={lesson.activities.length}
                    labels={lesson.progressLabels}
                  />
                </div>
                <div className="hidden sm:block shrink-0 w-8 sm:w-[60px]" aria-hidden="true" />
              </>
            )}
          </div>
        )}

        <SceneErrorBoundary onBackToMap={onExit}>
          <Suspense fallback={<Fallback />}>{renderStage()}</Suspense>
        </SceneErrorBoundary>
      </main>
      {showProgress && (
        <Suspense fallback={null}>
          <MiniCalculator />
          <KeyboardShortcutsHint />
        </Suspense>
      )}
    </div>
  );
};

export default LessonRunner;

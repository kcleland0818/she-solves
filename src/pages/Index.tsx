import { useState, useEffect, useCallback, type ReactNode } from "react";
import TownMap from "@/components/TownMap";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import OfflineIndicator from "@/components/OfflineIndicator";
import ReloadDebugButton from "@/components/ReloadDebugButton";
import LessonRunner, { type RunnerStage } from "@/components/LessonRunner";
import smoothieLesson from "@/content/lessons/smoothie.json";
import bakeryLesson from "@/content/lessons/bakery.json";
import bookstoreLesson from "@/content/lessons/bookstore.json";
import arcadeLesson from "@/content/lessons/arcade.json";
import type { Lesson } from "@/content/lessons/types";
import { isShopCompleted } from "@/lib/progress";
import WorldSwitcher from "@/components/WorldSwitcher";
import GreenhouseTrail from "@/components/GreenhouseTrail";
import StudentSwitcher from "@/components/StudentSwitcher";
import ContinueButton from "@/components/ContinueButton";
import { getActiveStudent, setActiveStudent, studentKey } from "@/lib/students";
import { firstUnfinishedActivity, isLessonInProgress } from "@/lib/resume";
import { getStoredWorld, setStoredWorld, type World } from "@/lib/world";

type Shop = "smoothie" | "bakery" | "bookstore" | "arcade";

const LESSONS = {
  smoothie: smoothieLesson as Lesson,
  bakery: bakeryLesson as Lesson,
  bookstore: bookstoreLesson as Lesson,
  arcade: arcadeLesson as Lesson,
};

const SHOP_BY_ID: Record<string, Shop> = {
  [LESSONS.smoothie.id]: "smoothie",
  [LESSONS.bakery.id]: "bakery",
  [LESSONS.bookstore.id]: "bookstore",
  [LESSONS.arcade.id]: "arcade",
};

type Screen =
  | { kind: "town" }
  | { kind: "shop"; shop: Shop; stage: RunnerStage };

const SCREEN_STORAGE_KEY = "shesolves:screen";

const isValidStage = (s: unknown): s is RunnerStage => {
  if (!s || typeof s !== "object") return false;
  const k = (s as { kind?: unknown }).kind;
  if (k === "welcome" || k === "complete" || k === "practice") return true;
  if (k === "activity") {
    const idx = (s as { idx?: unknown }).idx;
    return typeof idx === "number" && idx >= 0;
  }
  return false;
};

const getInitialScreen = (): Screen => {
  if (typeof window === "undefined") return { kind: "town" };
  try {
    const raw = window.sessionStorage.getItem(studentKey(SCREEN_STORAGE_KEY));
    if (!raw) return { kind: "town" };
    const parsed = JSON.parse(raw);
    if (parsed?.kind === "town") return { kind: "town" };
    if (
      parsed?.kind === "shop" &&
      (parsed.shop in LESSONS) &&
      isValidStage(parsed.stage)
    ) {
      const lesson = LESSONS[parsed.shop as Shop];
      if (parsed.stage.kind === "activity" && parsed.stage.idx >= lesson.activities.length) {
        return { kind: "town" };
      }
      return { kind: "shop", shop: parsed.shop as Shop, stage: parsed.stage as RunnerStage };
    }
  } catch {
    // ignore
  }
  return { kind: "town" };
};

const saveScreen = (screen: Screen) => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(studentKey(SCREEN_STORAGE_KEY), JSON.stringify(screen));
  } catch {
    // ignore
  }
};

const StudentHome = ({ student }: { student: ReactNode }) => {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [world, setWorld] = useState<World>(getStoredWorld);
  const changeWorld = (w: World) => { setWorld(w); setStoredWorld(w); };
  const switcher = (
    <div className="flex flex-wrap items-start justify-center gap-2">
      <WorldSwitcher world={world} onChange={changeWorld} />
      {student}
    </div>
  );
  const resumeShop = (Object.keys(LESSONS) as Shop[]).find((k) => isLessonInProgress(LESSONS[k], isShopCompleted(LESSONS[k].id)));

  useEffect(() => {
    saveScreen(screen);
  }, [screen]);

  const enterShop = (shopId: string) => {
    const shop = SHOP_BY_ID[shopId];
    if (!shop) return;
    const lesson = LESSONS[shop];
    const resumeIdx = firstUnfinishedActivity(lesson);
    const stage: RunnerStage = isShopCompleted(lesson.id)
      ? { kind: "activity", idx: 0 }
      : isLessonInProgress(lesson, false) && resumeIdx !== null
        ? { kind: "activity", idx: resumeIdx }
        : { kind: "welcome" };
    setScreen({ kind: "shop", shop, stage });
  };

  const goToTown = () => setScreen({ kind: "town" });

  const handleStageChange = useCallback((stage: RunnerStage) => {
    setScreen((s) => (s.kind === "shop" ? { ...s, stage } : s));
  }, []);

  if (world === "greenhouse") {
    return (
      <>
        <GreenhouseTrail topSlot={switcher} />
        <ThemeSwitcher />
        <OfflineIndicator />
      </>
    );
  }

  if (screen.kind === "town") {
    return (
      <>
        <TownMap
          onEnterShop={enterShop}
          topSlot={<>
            {switcher}
            {resumeShop && (
              <ContinueButton
                place={LESSONS[resumeShop].shopName}
                step={(firstUnfinishedActivity(LESSONS[resumeShop]) ?? 0) + 1}
                total={LESSONS[resumeShop].activities.length}
                onContinue={() => enterShop(LESSONS[resumeShop].id)}
              />
            )}
          </>}
        />
        <ThemeSwitcher />
        <OfflineIndicator />
        <ReloadDebugButton />
      </>
    );
  }

  return (
    <>
      <LessonRunner
        key={screen.shop}
        lesson={LESSONS[screen.shop]}
        initialStage={screen.stage}
        onStageChange={handleStageChange}
        onExit={goToTown}
      />
      <ThemeSwitcher />
      <OfflineIndicator />
      <ReloadDebugButton />
    </>
  );
};

const Index = () => {
  const [student, setStudent] = useState(getActiveStudent);
  const change = (id: string) => { setActiveStudent(id); setStudent(getActiveStudent()); };
  return (
    <StudentHome
      key={student.id + student.name}
      student={<StudentSwitcher active={student} onChange={change} />}
    />
  );
};

export default Index;

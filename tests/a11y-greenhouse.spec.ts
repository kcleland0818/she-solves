import { test, expect } from "../playwright-fixture";
import { runAxe } from "./a11y-helpers";

const station1Name = /^Station 1: The Balanced Apothecary/;

async function audit(page: any, label: string) {
  const result = await runAxe(page, label);
  expect(result.violations).toEqual([]);
  const layout = await page.evaluate(() => {
    const small = [...document.querySelectorAll<HTMLElement>(
      'button,a[href],input,select,textarea,[role="button"],[role="radio"],[role="switch"]',
    )].filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0 &&
        !element.closest('[aria-hidden="true"]') &&
        !(element.classList.contains("sr-only") && document.activeElement !== element) &&
        (rect.width < 44 || rect.height < 44);
    }).map((element) => ({
      name: element.getAttribute("aria-label") || element.textContent?.trim(),
      width: Math.round(element.getBoundingClientRect().width),
      height: Math.round(element.getBoundingClientRect().height),
    }));
    return { overflow: document.documentElement.scrollWidth > innerWidth, small };
  });
  expect(layout, label).toEqual({ overflow: false, small: [] });
}

async function addWeight(page: any, value: number) {
  await page.getByRole("button", { name: `Add ${value} weight to right pan. ${value} dots.`, exact: true }).click();
  await expect(page.getByRole("button", { name: `Remove ${value} weight from right pan. ${value} dots.`, exact: true })).toBeVisible();
}

async function solveScale(page: any, values: number[]) {
  for (const value of values) await addWeight(page, value);
  await page.getByRole("button", { name: "Check the balance", exact: true }).click();
  await expect(page.getByRole("region", { name: "The pans match!", exact: true })).toBeVisible();
}

test("a11y audit: complete Greenhouse lesson and practice", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 605, height: 585 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("shesolves:world", "greenhouse");
    localStorage.setItem("shesolves:color-mode", "light");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  const station1 = page.getByRole("button", { name: station1Name });
  await expect(station1).toBeVisible();
  await audit(page, "greenhouse-map");

  await page.getByRole("button", { name: /^Station 2:/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "still sealed" })).toBeVisible();
  await audit(page, "greenhouse-locked-note");

  await page.getByRole("button", { name: "Change color theme", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Color theme", exact: true })).toBeVisible();
  await audit(page, "greenhouse-theme-dialog");
  await page.getByRole("button", { name: "Close theme picker", exact: true }).click();

  await station1.click();
  await expect(page.getByRole("region", { name: "Welcome to the Balanced Apothecary", exact: true })).toBeVisible();
  await audit(page, "greenhouse-welcome");
  await page.getByRole("button", { name: "Leave lesson and return to garden map", exact: true }).click();
  await expect(page.getByRole("alertdialog", { name: "Leave this lesson?" })).toBeVisible();
  await audit(page, "greenhouse-leave-dialog");
  await page.getByRole("button", { name: "Keep going", exact: true }).click();

  await page.getByRole("button", { name: /^Step into the Apothecary/ }).click();
  await expect(page.getByRole("heading", { name: "⚖️ Make the Pans Match", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Open calculator. Supports keyboard input when open.", exact: true }).click();
  await expect(page.getByRole("button", { name: "Close calculator", exact: true })).toBeFocused();
  await audit(page, "greenhouse-calculator");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open calculator. Supports keyboard input when open.", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene1");

  await page.getByRole("button", { name: "Hint", exact: true }).click();
  await expect(page.getByRole("region", { name: "Rowan’s hint", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene1-hint");
  await page.getByRole("button", { name: "Check the balance", exact: true }).click();
  await expect(page.getByRole("region", { name: "Not balanced yet — try again", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene1-retry");
  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await solveScale(page, [2, 4]);
  await audit(page, "greenhouse-scene1-solved");
  await page.getByRole("button", { name: "Meet the mystery jar →", exact: true }).click();
  await expect(page.getByRole("heading", { name: "🏺 Discover the Mystery Jar", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene2");

  await page.getByRole("button", { name: "Leave lesson and return to garden map", exact: true }).click();
  await page.getByRole("button", { name: "Back to map", exact: true }).click();
  const resume = page.getByRole("button", { name: /^Continue The Balanced Apothecary: activity 2 of 3/ });
  await expect(resume).toBeVisible();
  await audit(page, "greenhouse-resume-map");
  await resume.click();
  await solveScale(page, [2, 5]);
  await audit(page, "greenhouse-scene2-solved");
  await page.getByRole("button", { name: "Write it with symbols →", exact: true }).click();
  await expect(page.getByRole("heading", { name: "🌿 Write What the Scale Shows", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene3");

  await page.getByRole("button", { name: "Hint", exact: true }).click();
  await expect(page.getByRole("region", { name: "Rowan’s hint", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Check equation", exact: true }).click();
  await audit(page, "greenhouse-scene3-incomplete");
  for (const tile of ["x", "=", "3", "+", "8"]) {
    await page.getByRole("button", { name: `Add ${tile} tile`, exact: true }).click();
  }
  await page.getByRole("button", { name: "Check equation", exact: true }).click();
  await audit(page, "greenhouse-scene3-wrong");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  for (const tile of ["x", "+", "3", "=", "8"]) {
    await page.getByRole("button", { name: `Add ${tile} tile`, exact: true }).click();
  }
  await page.getByRole("button", { name: "Check equation", exact: true }).click();
  await expect(page.getByRole("button", { name: "Finish at the Apothecary →", exact: true })).toBeFocused();
  await audit(page, "greenhouse-scene3-solved");
  await page.getByRole("button", { name: "Finish at the Apothecary →", exact: true }).click();
  await expect(page.getByRole("heading", { name: "The scales are balanced!", exact: true })).toBeFocused();
  await audit(page, "greenhouse-completion");

  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Practice with fresh jars", exact: true }).click();
  const puzzle = await page.evaluate(async () => {
    const module = await import("/src/content/generators/balancePuzzles.ts");
    return module.generateBalancePuzzle(0);
  });
  await audit(page, "greenhouse-practice");
  await solveScale(page, puzzle.target <= 5 ? [puzzle.target] : [5, puzzle.target - 5]);
  await audit(page, "greenhouse-practice-solved");
  await page.getByRole("button", { name: "Back to wrap-up", exact: true }).click();
  await page.getByRole("button", { name: "Back to the garden map", exact: true }).click();
  const station2 = page.getByRole("button", { name: /^Station 2:.*Open$/ });
  await expect(station2).toBeVisible();
  await audit(page, "greenhouse-map-complete");
  await station2.click();
  await expect(page.getByRole("heading", { name: "The Infusion Lab", exact: true })).toBeFocused();
  await audit(page, "greenhouse-coming-soon");
});

test("a11y audit: Greenhouse stable hover contrast in every theme", async ({ page }) => {
  await page.setViewportSize({ width: 605, height: 585 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("shesolves:world", "greenhouse");
    localStorage.setItem("berry-bliss:kbd-hint-dismissed", "1");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: station1Name }).click();
  await page.getByRole("button", { name: /^Step into the Apothecary/ }).click();
  const hint = page.getByRole("button", { name: "Hint", exact: true });
  await expect(hint).toBeVisible();
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  for (const theme of ["berry", "calm", "warm", "high-contrast"]) {
    for (const mode of ["light", "dark"]) {
      await page.evaluate(([nextTheme, nextMode]) => {
        const root = document.documentElement;
        if (nextTheme === "berry") delete root.dataset.theme;
        else root.dataset.theme = nextTheme;
        root.classList.toggle("dark", nextMode === "dark");
      }, [theme, mode]);
      await hint.hover();
      const result = await runAxe(page, `greenhouse-${theme}-${mode}-hover`);
      expect(result.violations).toEqual([]);
    }
  }
});

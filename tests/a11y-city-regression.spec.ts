import { test, expect } from "../playwright-fixture";
import { runAxe } from "./a11y-helpers";

// Direct mounting checks every saved stage, including completion and practice
// screens that the older best-effort walkthrough did not always reach.
for (const shop of ["smoothie", "bakery", "bookstore", "arcade"]) {
  test(`City accessibility regression: ${shop}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    for (const theme of ["berry", "calm", "warm", "high-contrast"]) {
      for (const mode of ["light", "dark"]) {
        for (const stage of [{ kind: "complete" }, { kind: "practice" }, { kind: "activity", idx: shop === "smoothie" ? 1 : 0 }]) {
          await page.evaluate(({ shop, stage, theme, mode }) => {
            localStorage.clear();
            sessionStorage.clear();
            localStorage.setItem("shesolves:world", "town");
            localStorage.setItem("shesolves:theme", theme);
            localStorage.setItem("shesolves:color-mode", mode);
            sessionStorage.setItem("shesolves:screen", JSON.stringify({ kind: "shop", shop, stage }));
          }, { shop, stage, theme, mode });
          await page.reload({ waitUntil: "domcontentloaded" });
          await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();
          await page.evaluate(async () => {
            await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
          });
          await page.waitForFunction(() => !document.getAnimations().some(animation =>
            animation.playState === "running" && animation.effect?.getTiming().iterations !== Infinity));
          const result = await runAxe(page, `city-${shop}-${stage.kind}-${theme}-${mode}`);
          expect(result.violations).toEqual([]);
          await expect(page.getByRole("main")).toHaveCount(1);
        }
      }
    }
  });
}

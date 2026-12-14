# Station 2: The Infusion Lab (Undoing Steps)

Rowan's second station teaches inverse operations: if a recipe did something to a potion, you undo it in reverse order to find what you started with. It follows the same shape as the Balanced Apothecary: welcome, three short lessons from hands-on to symbols, fresh practice, and a completion screen that unlocks the Harvest Benches.

## The story
Rowan's apprentice followed a recipe card but forgot to write down how many drops of moonflower nectar were in the vial at the start. The recipe steps are still on the card ("add 3 drops", "double it"). The learner runs the steps backwards with an undo pipette to find the starting amount.

## Lessons
```text
Welcome ──> 1. Do and Undo ──> 2. Reverse the Recipe ──> 3. Write the Undo ──> Complete
               (one step)        (two steps, order)        (symbols)          + Practice
```

1. **Do and Undo (concrete, one step)**
   - A glass vial shows drops as visible dot groups (never more than 10).
   - Learner presses a recipe step ("add 3 drops") and watches drops fall in, then picks the matching undo from a small set of pipette tools ("take out 3", "add 3", "halve") to return to the start.
   - Pairs taught: add ↔ take away, double ↔ halve.

2. **Reverse the Recipe (two steps, order matters)**
   - A recipe card with two steps, for example "add 3, then double". The vial shows the end amount.
   - Learner taps undo steps in order; the card highlights which step is being undone, bottom to top.
   - Undoing in the wrong order shows a gentle hint about working from the last step back, without revealing the answer. They can try again freely.

3. **Write the Undo (symbols)**
   - The same kind of recipe is shown as x + 3 = 7 and later 2x = 8, beside the vial picture.
   - Learner builds the undo with tiles (7 − 3 = x) using the same equation-tile pattern as the Apothecary, then sees the starting amount filled into the vial.

**Practice:** fresh seeded recipes (one or two steps, small numbers, whole-number answers), unlimited retries, a practice count that never changes station progress. Works offline.

## Supports for dyscalculia
- Drops always shown as countable dot groups alongside any number.
- One consistent colour for "do" steps and a different one for "undo" steps, always paired with an icon and words so meaning is never colour-only.
- Hint, Check and Start-over responses appear below the controls in the labelled feedback area, like the Apothecary.
- No timers, no em dashes once symbols appear, worked explanation only after a correct answer.
- Every pipette and tile is at least 44px and fully usable by keyboard and touch; reduced-motion students see drops appear instantly.

## Checks
- Unit tests: undo pairs, reverse-order rule, generator always gives whole-number starting amounts within range.
- Browser: full keyboard and touch playthrough on phone and desktop, all themes in light and dark, 200% text, plus completion unlocking the Harvest Benches.

## Technical details
- New `PotionReverser` template (`src/components/templates/`), driven by `src/content/greenhouse/infusion/scene1-3.json`; Apothecary JSON stays where it is.
- Lesson config for `infusion` registered with `LessonRunner`, reusing the Greenhouse completion/exit/header hooks so Town progress stays separate.
- Reuse `RowanSpeech`, the typed feedback-region pattern, and `EquationTiles` (extended to accept an undo target) for lesson 3.
- New seeded generator `src/content/generators/undoRecipes.ts` (mulberry32) and an `InfusionPractice` component.
- `GreenhouseTrail` opens the lesson instead of "Coming soon" for `infusion`; completion calls `greenhouseProgress` to unlock `harvest`.
- Infusion welcome/completion screens reuse the Apothecary layouts with a short illustrated lab header (generated image).

## Optional ideas
- A three-step recipe challenge in practice once two-step recipes are solid.

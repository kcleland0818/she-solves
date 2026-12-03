# Build the Balanced Apothecary lesson

Create Station 1 as a complete, gentle algebra lesson with Rowan and repeatable practice.

## Learning flow
- Welcome learners with Rowan and explain that balanced pans show equal amounts.
- Activity 1: add and remove real-looking weights until two pans balance; no algebra symbols.
- Activity 2: use the same hands-on scale to discover a mystery herb jar's weight.
- Activity 3: build the matching equation from visual tiles, connecting the jar to `x` only after the concrete exploration.
- Give method-focused hints after mistakes, worked explanations after success, unlimited retries, and a Master of the Scales skill stamp.

## Dyscalculia and accessibility supports
- Small numbers, numerals paired with dice-style dot patterns, and consistent jar/weight styling.
- Tap, drag, and keyboard controls; 44px targets; clear text descriptions of every visual state.
- No timers or penalties, gentle reduced-motion-aware balance movement, and visible focus.
- Keep all learning and practice usable offline.

## Practice and progress
- Add a seeded generator for fresh mystery-jar puzzles valued 1–10 with botanical ingredients.
- Save practice totals separately and allow fresh challenges without changing story progress.
- Completing the lesson marks only the Apothecary complete and unlocks the Infusion Lab.

## Technical approach
- Add a reusable `ApothecaryScale` interaction plus JSON-backed Station 1 activities.
- Reuse the lesson runner with Greenhouse-specific completion/exit hooks so Town progress stays separate.
- Add Rowan's mentor artwork and a Greenhouse completion/practice experience.
- Add unit tests for balancing, equation acceptance, generation, and saved progress; verify the full journey by touch and keyboard, including accessibility and phone layouts.

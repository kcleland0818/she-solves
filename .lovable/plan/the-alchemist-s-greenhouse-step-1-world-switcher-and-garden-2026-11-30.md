# The Alchemist's Greenhouse — Step 1: World Switcher and Garden Trail

Build the first piece of the new algebra world from your pasted outline: a way to switch worlds at the top of the screen, and the Greenhouse's winding garden trail with 5 stations that unlock in order. The station lessons themselves (scale, mentor Rowan, potion reverser, practice) come in later steps.

## What the learner sees

1. **World switcher at the top** — next to the theme picker, a two-option toggle: "SheSolves Town" and "The Alchemist's Greenhouse". Large tap targets, works with keyboard, announces the current world to screen readers.
2. **Greenhouse trail** — a cozy, witchy greenhouse scene (soft moss greens, warm lantern amber, parchment) with a winding stone path and 5 stepping-stone stations:
   1. The Balanced Apothecary — one-step equations (unlocked)
   2. The Infusion Lab — undoing steps
   3. The Harvest Benches — combining like terms
   4. The Seed Plots — distributive property
   5. The Tea Tin Market — two-step equations
3. **Locked stations** show a botanical wax seal with a plain sentence: "Finish The Balanced Apothecary to open this." Tapping a locked station explains why instead of doing nothing.
4. **Station 1** opens a friendly "Coming soon — Rowan is preparing the scales" card for now, with a button back to the trail.
5. **Remembers your world** — reloading keeps you in the world you last chose; Town progress is untouched.

## Dyscalculia-friendly rules for the whole world
- Sequential: a station opens only after the one before it is finished.
- Small numbers, plain words, one idea per screen, no timers.
- Meaning never relies on color alone (icons + text on every station state).
- Calm motion, respects reduced-motion settings; works offline like the Town.

## Later steps (separate plans)
2. Apothecary scale with dot-pattern weights. 3. Station 1 lesson with Rowan and "Master of the Scales" stamp, unlocking Station 2. 4. Infusion Lab potion reverser. 5. Offline practice for Stations 1–2.

## Technical details
- `src/lib/world.ts`: `World = "town" | "greenhouse"`, saved in localStorage (same pattern as `theme.ts`).
- `src/components/WorldSwitcher.tsx`: radio-group toggle rendered beside `ThemeSwitcher` in `Index.tsx`.
- `src/content/greenhouse/stations.ts`: ordered station list (id, title, topic, icon, prerequisite id).
- `src/lib/greenhouseProgress.ts`: completed-station set in localStorage, separate from `progress.ts`; `isStationUnlocked(id)` = first station or prerequisite completed. Unit tests for the unlock order.
- `src/components/GreenhouseTrail.tsx`: SVG winding path with station buttons (44px+ targets, aria labels incl. locked state); `Index.tsx` renders it when world is greenhouse, otherwise the existing TownMap/shop flow unchanged.
- Greenhouse colors as scoped CSS variables checked for contrast across all existing themes and light/dark; axe check plus a test added to the a11y suite.
- Record the world/progress separation rule in AGENTS.md.

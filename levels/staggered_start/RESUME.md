# RESUME — staggered_start

## Design
Water + Air, motor on. Two stones (two crates ride between them as spacers) go out on one slow belt
while Air's turbine runs; gates B, A, C lie on the road in that order but their plates lie A, B, C
along the belt, so Water must hold the trailing stone back with her seat-brake until the lead stone
reaches plate A (gate A flickers open), then sprint up the stair.

## Passes
check: no problems, 19.8 s, 2/2 gems, four shortcuts fail at gate A. recovery.mjs: 3 cases win.
Water's release window: 165..335 ticks after the spin (2.8 s). Belt 1.25 px/t, plates 16/27/32.

## Fails
Nothing failing. Still to do: NOTES.md final, meta.json, ideas.mjs key, hints, par 2400, novelty,
review checklist, build + catalog.

## Next
Write meta/NOTES, coin `stagger-sets-the-window-order` in tools/ideas.mjs, run novelty, build, catalog.

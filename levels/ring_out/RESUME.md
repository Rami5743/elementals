# Ring Out — resume notes

## Design
Fire + Air. One key opens the launch gate and draws in the landing across the chasm, so Air only
gets over by being in the air while the key changes: first Fire lets go of his lava-plate key
mid-flight; then Air winds a turbine clock on the far bank, comes home through the pit, and
launches with Fire on her head so the clock runs out under them in mid-glide.

## What passes
`check`: solved in 24.3 s, 2/2 gems, no problems; five shortcut scripts fail for the right reasons
(prop the gate at the lava sill, Fire waits in the sill, Fire leaps as the clock ends, boost out
of the pit, glide with the key held). Windows: flight 1 release ~127 ticks, flight 2 launch ~110.

## What fails
Nothing in check. Still to do: clock length (DUR 900 now), par, recovery.mjs, NOTES.md, meta.json,
ideas.mjs key, novelty, build + catalog.

## Next
Tune DUR, write recovery.mjs (make() in solution.mjs takes mistakes), then NOTES/meta/novelty.

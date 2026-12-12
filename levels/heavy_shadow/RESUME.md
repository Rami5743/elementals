# Heavy Shadow: resume notes

## Design
The bridge over the pit is a ground span held by a heavy plate plus sky spans that stand only
while something heavy is flying over them (heavy plates hung along Air's glide line); there are
exactly two heavy things, so the stone keeps the ground span and Earth rides Air through the sky
while Fire and Water (who sent the lift up together) run across behind them.

## What passes
`node kit.mjs check heavy_shadow`: no problems, solved in 17.4 s (scratch par 60 s), no gems yet. The stone now starts on the launch ledge; Earth rides up on Air and pushes it down onto the ground-span plate.

## What fails
Nothing fails, but the level is too short (17.4 s < 20 s floor) and has no gems, shortcuts,
recovery script, NOTES, meta or hints yet.

## Next
Add a phase that is puzzle (not walking) to reach 20-30 s; then gems (tools/gem-spots.mjs),
shortcut scripts, recovery.mjs, NOTES.md, meta.json (order 408), novelty, build, catalog.
Generator lives in the scratchpad (heavy_shadow/gen.mjs); level.json is its output.

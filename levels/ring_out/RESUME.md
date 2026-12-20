# Ring Out — resume notes

## Design
Fire + Air. One key opens the launch gate and draws in the landing across the chasm, so Air only
gets over by being in the air while the key changes: first Fire lets go of his lava-plate key
mid-flight; then Air winds a turbine clock on the far bank, comes home through the pit, and
launches with Fire on her head so the clock runs out under them in mid-glide.

## What passes
level.json validates (generator: scratchpad ring_out/gen.mjs, DUR=900). Air's first flight,
the clock and the walk home through the pit run in the script.

## What fails
`fire timed out waiting for centre on Air at tick 874 (at 9.16)` — boarding Air's head.

## Next
Fix Fire's climb onto Air's head, then tune LAUNCH_AT so the clock expires mid-glide.

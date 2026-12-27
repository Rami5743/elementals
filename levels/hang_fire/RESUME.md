# Hang Fire — resume notes

## Design
Fire + Air. Air's slow glide down a column of hanging plates holds Fire's door open, and Fire's long hang in a thermal over his lava holds Air's door open; the one turbine that warms Fire's pit also blows up Air's glide shaft, so Air must come all the way down first and only then ride up again to spin it.

## What passes
level.json valid; solution.mjs solves in 19.6 s; both co-op tests pass.

## What fails
fdoor warning: open only 0.6 s (expected ~1.9 s from a 1.6 px/tick glide through 6 plates). Solve 19.6 s, under 30.

## Next
Trace Air's glide in the shaft; add a phase for length; gems; shortcuts; recovery.mjs.

# Fuse Box: resume notes

## Design
Fire + Water + Air. The lake is an airlock (freeze pad opens the near door, shuts the far one; let go, the ice burns out like a fuse), so Water can only cross behind Air, who holds the turbine key to the far door from inside, after Fire melts the ice in front of it; then everyone but Water comes back on the opposite pad sequence. Full design in DESIGN.md.

## What passes
level.json validates (`node kit.mjs show fuse_box` prints no problems). Freeze pads may only target pools, so each pad shares its tile with a light plate over a one-tile water basin (only Water can stand there), and the plates drive the two mouths.

## What fails
No solution yet (the scaffold's solution.mjs is the starter's).

## Next
Write solution.mjs as companions (fire, water, air) and run check.

# Back of the Queue: resume

## Design
Fire, Water and Earth share a tunnel one tile high where nobody can pass anybody; each home is a pit under a trapdoor that opens only while partners hold its plates (Fire's: one plate each side; Water's: Earth's heavy plate on its left; Earth's: Fire standing at home), and the only way to the back of the queue is to drop through a held trapdoor and climb round by the gallery and a chimney of one-way ledges. They start in the wrong order (Fire, Water, Earth from the left), so Water must fall through Fire's trapdoor to get behind, and Earth must drop into its own open home and climb out again to get behind Water.

## What passes
level.json validates; spawns safe. Queue logic brute-forced: 5 moves minimum from the start order.

## What fails
solution: water timed out waiting for Fire and Earth to hold Fire's trapdoor at tick 3060 (at 11.06).

## Next
Trace why Water stops at 11.06 instead of 10.5 (generator: scratchpad back_of_the_queue/gen.mjs).

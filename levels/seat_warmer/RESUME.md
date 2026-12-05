# RESUME — Seat Warmer (4p, motor off)

## Design
Gates count "warm seats": one-tile basins of each element's own liquid with a plate over each, held by the owner standing in it or by the one crate floated in, and anyone can push the crate into a basin but only its owner can push it out (the pusher has to step into the liquid). So the crate is passed along a row of seats from owner to owner, and at each 3-of-3 gate the first to follow it through is the one whose far seat it is warming, not whoever is nearest.

Plan: room A (near seats L,W,M; Air seatless carries the crate through gate 1 into the far seats L,W,M in room B, leapfrog F,W,E), room B (near seats of gate 2: V,W,L, bucket brigade seats them, Earth seatless carries the crate through gate 2), room C (far seats of gate 2, then exits).

## What passes
Nothing yet: design only.

## What fails
Not built yet. Open physics question: can a crate be pushed from a flush bank into a one-tile basin (crate floats 2 px above the floor line)?

## Next
Probe the crate push into/out of a flush basin, then write gen.mjs for the layout.

# Lock Keeper: resume notes

## Design
Earth + Water. One rope with two two-wide cages (left cage A light, right cage B carries a half-weight of its own) is Earth's only way up; Water alone climbs a stair behind a water moat. Earth (2) rises only against Water AND the crate on the far cage (2.5), and the crate starts downstairs beside Earth, so Water must first climb up and ride down to haul the crate UP, away from Earth, with Earth anchoring a cage while she steps off, before the rope can lift him.

## What passes
Design written; abstract search (scratchpad rope/bfs.mjs) proves the order is forced (20 moves) and every reachable state can still be won.

## What fails
No level.json yet (scaffold only).

## Next
Write the generator, build level.json, then the solution script.

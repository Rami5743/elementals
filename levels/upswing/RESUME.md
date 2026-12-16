# Upswing — resume notes

## Design
Earth + Fire, motor on. A rolling stone in a damped trough presses a plate only at the top of its first big swing (that plate drives the lake's pool: a plate can drive a pool, measured), and comes to rest on a heavy plate at the bottom that opens the gate standing over the lake's first tile; so the lake is frozen from the top of the swing for `duration` ticks, the gate opens only when the swing has died, and Fire must run gate + lake in the gap, to light the torch that freezes the lake for good so Earth can follow.

## Passes
Probes: plate -> pool works; pure V (no flat) swings for ever; 3-deep V with 2-tile flat: first right apex at ~66 ticks after release, rest at ~180.

## Fails
No level.json yet.

## Next
Generator in scratchpad/upswing/gen.mjs; measure the beat plate contact; set pool duration so the window (gate passable -> thaw) is ~3 s.

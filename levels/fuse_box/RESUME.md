# Fuse Box: resume notes

## Design
Fire + Water + Air. The lake is an airlock (freeze pad opens the near door, shuts the far one; let go, the ice burns out like a fuse), so Water can only cross behind Air, who holds the turbine key to the far door from inside, after Fire melts the ice in front of it; then everyone but Water comes back on the opposite pad sequence. Full design in DESIGN.md.

## What passes
First solution runs: `check` solves it in 10.4 s, co-op tests pass (water now starts east with the only pad).

## What fails
Too short (10.4 s), and the computer-partner hand-back test strands them; also a soft-lock: Fire left in the east hall when Water and Air go home.

## Next
Rework: the east bank is Water's water (nobody else stands there); the turbine sits in a notch at the end of the tunnel, so Fire must go in alone to melt the plug, come back, and swap with Air at the near mouth. Three runs, aim 30 s+.

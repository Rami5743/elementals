# RESUME — Metronome (3p, Water + Earth + Air, motor ON, order 293)

Started 17:22 UTC. Milestone 2-3 (17:48): level validates, solution runs to the final race (Earth is shut out at the gate: tune fuse vs run).

## New behaviour (measured 17:28, probe in scratchpad/p3/probe1.mjs)
A rolling boulder let go at the top of a V trough (two 45-degree slopes, 4 tiles deep) swings
to and fro like a pendulum: down one flank, up the other almost as high, back again, about
2 s a swing, losing a little height each time, and comes to rest at the bottom after ~1000
ticks. Nothing in tools/ideas.mjs builds on it (no "swing"/"pendulum"). New key:
`pendulum-stone-is-a-fuse`.

## Core
The stone swinging in its trough is the gate's fuse: a heavy plate at the trough's bottom,
wired inverted to the gate, keeps the gate open exactly while the stone swings, and shuts it
when the stone settles. Any body standing on the slope under the stone stops it (it pushes
nobody) — that pauses the clock with the gate open; stepping away restarts the swing.

## Roles
- Earth: the only one who can wind the clock (push the stone back up the flank).
- Air: the only one who reaches the chock lever (high ledge) that lets the stone go.
- Water: the only one who reaches the brake spot in the trough (through her water channel);
  she holds the swing (gate open) while slow Earth walks through, then lets go and races
  the fuse herself (the motor beat; a miss = Earth rewinds, costs time).

## Wrong plans
1. Everyone runs on the first swing: Earth is too slow for one fuse.
2. Water brakes before Earth has wound / brakes low: a short fuse, she can't make it.

## Next
Generator in scratchpad/metronome/gen.mjs, then level.json, then solution.

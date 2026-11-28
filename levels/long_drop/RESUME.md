# Long Drop — resume notes

**Design (two sentences).** A rolling stone flies off a one-tile lip into a vault full of wind that
lifts every player out but never the stone: let go from anywhere up the slope it lands on the far
plate (Fire's lava gate), but stopped by somebody on the lip and let go there it drops short onto the
near plate (the exit hatch). Air carries the stone back between throws, so the far throw has to come
first (Fire into its room, where it must end) and the short throw last, braked by Water, the only one
left.

## Status: finished
- `node kit.mjs check long_drop`: No problems. Solved in 47.7 s, par 120 s, 3/3 gems, every player
  needed, four shortcuts fail for the intended reasons.
- `node tools/novelty.mjs long_drop`: PASS (invented), key `brake-sets-the-throw` (added to
  tools/ideas.mjs).
- NOTES.md and meta.json written (order 263, motor); build.mjs and catalog.mjs run.
- Generator and probes live in the session scratchpad only (gen.mjs, probe2/probe3.mjs).

## Measured (probe3)
- Let go anywhere up the slope: rests at x=14.22 (far plate x14-15). From the last cell (brake on
  the lip, hopping back uphill): 11.06-11.5 (near plate x11-12). Stepping off forward: far.
- The `lipguard` fan sliver (x 9.75-10) lifts any brake standing far enough out to leave the stone
  resting on the lip (which would be permanent); held stone is never past x 8.2, jam began at 8.3.

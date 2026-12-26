# RESUME — sieve_shaft (3p, motor OFF, order 496)

## Design
Flames across a one-wide loop-lift shaft stop every rider but Water, who puts them out by riding into them. Fire (riding down, set on the flames) and Earth (riding up, stalled under them) must each use the flames as a stop to free the next player before Water rides. Generator: scratchpad sieve_shaft/gen.mjs (copy of the logic is in level.json).

## What passes
Core v1 + one gem per player: `check` passes, 46.3 s, 3/3 gems, all three needed. No shortcuts or recovery.mjs yet.

## What fails
Nothing in check; design is linear (no real decision yet) — needs a second phase / a genuine wrong plan.

## Next
Deepen: add a phase where the flames' stops are wanted again or a resource with two claims; then gems, shortcuts, recovery.mjs, NOTES, meta, novelty.

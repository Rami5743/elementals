# Catch Basin — resume notes

## Design
A runaway stone skims over any pool and drops to the sump unless the pool's own element stands in
its way; then it stops in front of them and floats there for good. Earth pushes stones off a central
hill through gates Air opens; Fire catches two in the left lava pool, Water two in the right water
pool, and each island is the *other* catcher's road to their exit (they swap sides).

## What passes
- `node kit.mjs check catch_basin`: no problems, solved in 20.4 s (scripts in solution.mjs).
- Generator: scratchpad catch_basin/gen.mjs (pool [S,S,S,post], lip 2 above pool, roofs 2 tiles).

## What fails
- Only a warning: "air can jump over door gateL" (turbine within 5 tiles of the gate: false positive).
- Too short (20.4 s, target 30), no gems, no shortcuts/recovery/NOTES/meta yet.

## Next
Add a further phase (length + depth), gems, shortcut scripts, recovery.mjs, NOTES.md, meta.json.

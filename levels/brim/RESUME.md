# Brim — resume notes

**Design (two sentences).** A rope (pulley) with a brake: a door laid across the counterweight
pan's row, so whatever is loaded on that pan stands on the door and the rope waits. Earth + Air:
Earth is first the counterweight that sends Air up to the loft (and sinks to the cellar), then
climbs back, sets the brake *before* loading the one stone, loads it, boards the riders' pan, and
Air spins the loft turbine to let go: the loader rides its own counterweight.

Idea keys: `brake-lets-the-loader-ride` (untouched at 2 players), `twist-order`,
`machine-strands-operator`.

## Pivot (why not the first idea)
First tried to invent `load-height-sets-the-stop`: a lift wired inverted to a plate over its own
shaft rises until its load touches the plate (measured: works, hovers within 1 px). Abandoned:
(1) a rider holding a direction steps out of any 1-tile side opening the lift *passes* on the way
up (measured), so floors cannot be selected by stack height; (2) each body above you puts you
2 px higher than the tile grid, so only the top of a stack fits a 1-tile opening; (3) objects can
never leave a servo well sideways, so a crate fed in is lost for good (unwinnable states).

## Layout (generator in the scratchpad)
Loft floor row 3 (exits, turbine), hall floor row 11 (start, stone, brake lever, pan A at x8,
pan B alcove at x24 one step down), cellar floor row 20 (pan A's bottom, Earth's gem), a 2-wide
loop goods lift cellar<->hall, a one-way drop shaft loft->hall. Rope range 9; pan B weighs 0.5.

## Status
- [x] design
- [x] level.json validates
- [x] solution runs: `check` passes, 39.7 s, par 120 s, both gems
- [x] shortcut scripts: 4, all fail for the blocked reason (no-brake, hall release strands Air,
      boost up pan B's tube, stone pushed east stopped by the bump)
- [x] stone rolls and every wall of its reach is a slope, so it can never be cornered
- [x] NOTES.md, meta.json; novelty PASS (new here); audit --fast ok; build.mjs + catalog.mjs run

## Next
Done. `check`: No problems, 39 s, par 120 s. Nothing failing.

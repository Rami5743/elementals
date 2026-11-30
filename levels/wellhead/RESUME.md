# Wellhead — resume notes (work in progress)

Branch `claude/levels-4p-b`, order 363, 4 players (Fire, Water, Earth, Air), motor OFF.

## Core (invented): `rope-dips-the-heavy-side`

A pulley whose two pans bottom out ON a liquid tile. Measured (scratchpad `dip/probe.mjs`): a pan
that drops `range` tiles lands flush on the liquid tile at row `y + range`, and its rider stands
in that liquid: Fire on a water-bottomed pan dies, on a lava one lives. A rider on the owner's head
rides into the owner's well safely and can jump off into the chamber beside it.

So the heavier side of a rope always sinks into its own well, and every plank of the walkway is
the top pan of a rope: you can cross a plank only while its partner (down in another well)
outweighs you; otherwise it sinks under you into a well that is not yours.

## Layout (abstract model, scratchpad `wellhead/line.mjs`)

One-tile-high walkway on top (no jumping, no stacking), one-tile-high corridor at the bottom.
Four shafts, left to right: mud (rope 0), lava (rope 1), water (rope 0), mist (rope 1).
Rope 0: mud pan own weight 0, water pan own weight 0.5..1.5 (rests down). Rope 1: lava 0, mist
0.5 (rests down). At the bottom nobody crosses another's well; at the top a plank that is down is
a hole.

Best verified variant (BFS, 21-26 abstract steps, 0 dead states):
- Fire crosses the mud plank, sinks the lava plank into lava and walks into the Earth/Fire chamber.
- Earth sinks the mud plank into the mud: that raises the water plank as a bridge for Air.
- Air crosses lava plank (balanced 0.5 v 0.5) and the raised water plank, falls into its mist well.
- Air standing in the mist well makes the lava plank hold Water (1 v 0.5+0.5).
- Fire carries Earth up a gale from their chamber to the exit hall (top right); a gale loop
  from the exit hall back to the start removes every stranding.

## Blocking

Necessity: in the pure rope model Fire/Earth/Air come out necessary but Water (or, in the
variant where Water starts down in its own well and holds the mud plank for Fire, Air) can
finish while idle. Next: give the spare player a weight job or use the level's single allowed
element barrier for them; then tiles.

## Status

- [x] dip measured
- [x] abstract search (scratchpad `wellhead/*.mjs`)
- [ ] level.json
- [ ] solution.mjs
- [ ] check passes

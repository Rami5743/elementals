# Wellhead — resume notes (work in progress)

Branch `claude/levels-4p-b`, order 363, 4 players (Fire, Water, Earth, Air), motor OFF.

## Core (invented): `rope-dips-the-heavy-side`

A pulley whose two pans bottom out ON a liquid tile (measured: a pan that drops `range` tiles onto
a liquid row stands its riders in that liquid; Fire on a water-bottomed pan dies, on a lava one
lives). So the heavier side of a rope always sinks into its own well: everybody who rides the
sinking pan has to own that liquid, or ride on the head of the one who does (the carrier's liquid
is safe for a rider). And at the bottom the pan can only be boarded or left by the well's owner, or
by somebody standing on the owner's head. Going up is free of liquids, coming down is not: the
counterweight that lifts you has to be someone who may go into the other well.

## Plan

- Two storeys; the ropes are the only way up. Wells at the bottom of each pan: lava, water, mud,
  mist (one per element), so every descent is a question of who may go into which well.
- Weights on a rope: Air 1/2, Fire 1, Water 1, Earth 2, crate 1, boulder 3.
- Abstract search (scratchpad `wellhead/search.mjs`) before tiles: find a start / well layout whose
  shortest solution is long, forced, and has a counter-intuitive step (someone has to go back down).
- Every player a gem; aim >= 30 s; no state that cannot be finished (deaths restart, fine).

## Status

- [x] dip measured (scratchpad `dip/probe.mjs`)
- [ ] abstract search
- [ ] level.json
- [ ] solution.mjs
- [ ] check passes

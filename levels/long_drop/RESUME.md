# Long Drop — resume notes

**Design (two sentences).** A rolling stone comes down a launch slope and flies off a lip into a
vault full of updraft (it lifts every player out but not the stone): let go from anywhere on the
slope it lands far out on plate L, but held by a brake standing on the lip (a water tile, so only
Water can brake there) it starts from the last slope cell and drops short onto plate S. S opens the
lava way to Fire's room (where Fire must hold the plate for the last door), L opens the exit door,
and between the two throws Air runs the vault belt, takes the stone in the pocket and carries it
back up through a gale to the top of the slope.

- Fire + Water + Air, motor ON (precision: Air's jump clear of the stone over the water lip into the
  updraft, and the pocket catch).
- Idea key coined: `brake-sets-the-throw` (invented). Also `brake-is-the-pickup` (new at 3p).
- Order 263.

## Layout (generator: scratchpad gen.mjs)
- Gallery rows 1-3 (floor 4): hole x4-5 onto slope top, drop hole x28 to hall, up-gale x29-30,
  then door A (S) x32, lava x33-34 under 1-high roof, Fire's room x35-38 (plate F, Fire exit).
- Launch slope `\` (4,7)..(8,11), wall x3, lintel stub (6,5-6), water lip (9,12).
- Vault x10-22: gale rows 5-15, belt row 16 (Air's belt turbine), plates S/L row 15.
- Belt -> slot (23,15) -> slope to stop door (25,17) -> pocket (porter's shape, turbine (27,19)).
- Hall rows 13-16, floor 17, x28-38: spawns, door B (L) x33, door F (Fire's plate) x36, exits
  Water x37, Air x38.

## Status
- level.json validates (generator in scratchpad gen.mjs). Measured rest: long 14.22, short (lip brake) 11.84; plates near x12, far x14.
- Next: solution.mjs (porter scripts for pocket catch, carry, lintel deposit).

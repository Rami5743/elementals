# Holdfast — resume notes (4p, motor off, order 360)

**Design in two sentences.** Two lifts each carry a plate at their own top stop (seal-in): the
hoist stays up only for Earth riding the stone (heavy plate at rider height), the cage rises only
when the hoist arrives held and then stays up while anything stands on it — and the cage's load
also holds the hoist and is one of the vault door's two keys. Air starts the hoist from a turbine
it reaches only on a two-person tower on the cage, so everyone rides in one cascade, then Earth
has to throw the stone that carried him back down the chute onto the key plate, and the last one
on the cage holds everything up until Earth is through the vault door.

Idea key to coin: `cargo-seals-its-own-lift`.

Abstract search (scratchpad search2.mjs, hg variant): 0 dead states of 2662, 12 macro steps,
unsolvable without any one of the four.

## Layout (generator: scratchpad gen.mjs)
- Ground hall rows 14-18 (floor 19). Loft rows 6-8 (floor 9) x=5..13; vault x=15..22 behind door x=14.
- Hoist x=8: one-way tile at (8,19), platform rests at row 20 below it (no hole for the stone to jam).
- Cage x=20 in a 2-high dais x=18..22 (stone can't get up), one-way (20,17), platform rests at row 18.
- Turbine (20,14): touched only by Air on two partners on the cage. Seat plate heavy (8,7), crown (20,8).
- Chute x=5 from loft to hall; key plate heavy at (5,18) at its foot.

## Status
- level.json validates (`show` OK). No solution yet.

## Next
- Write solution.mjs: F onto cage, W on F, E pushes stone onto (8,19), E onto stone, Air on W.

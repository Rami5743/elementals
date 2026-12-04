# Points

**Introduces:** one freezepad wired to a normal pool and an inverted pool, so the pad is a set of railway points: whichever way Water stands, exactly one of the two pools is ice.

## The intended solution

1. Water stays off the pad, so the west pool (inverted) is ice. Air walks west through the one-tile tunnel over it.
2. Air rides the breeze up to the loft and pushes the crate east until it sits on the loft plate. The pad door opens and stays open.
3. Air drops down the hole beside the breeze and walks home east across the west pool, which is still ice.
4. Only now does Water climb the ledge, go through the pad door (taking her gem) and stand on the pad. The east pool freezes; a second later the west pool thaws.
5. Air crosses the east pool, runs over the plate there (the shelf door latches open) and takes its gem.
6. Air comes straight back across the east pool while Water still holds the pad.
7. Air climbs the ledge and goes through the shelf door into its exit; Water steps off the pad into hers, beside it.

## Why each player is needed

- **Water** is the only one who can stand on the freezepad. Without her the east pool is never ice and Air never reaches the plate that opens its own door.
- **Air** is the only one the breeze lifts, so only Air reaches the loft plate that holds the pad door. Without it Water never gets to the pad or to her exit, which stands beside the pad.
- `check` confirms both: neither can finish while the other idles at its exit.

## The insight

The pad does not "freeze the pool", it *chooses* a pool. Air can never have both, so every errand has to be run on the correct side of each pool before Water moves. And the pad-room door must be held by the crate, not by a person: the loft is one tile high, so the crate can only ever be pushed onto the plate, and it then holds the door for good.

## The interlock

Water stepping onto the pad is the step that costs: it freezes the east pool for Air but thaws the west pool behind it, so if Air is still west (in the loft or under it) Air is cut off from everything east for as long as Water stands there. Air's loft errand therefore has to be finished and Air home in the middle hall before Water takes the pad, although the pad door is already open and the obvious move is to go straight to it.

## Likely failures and how players recover

- **Water takes the pad as soon as the door opens** while Air is still in the loft: the west pool thaws, Air is stranded west. Recovery: Water steps off the pad (west pool refreezes at once), Air comes home, Water goes back. Costs time only.
- **Water steps off the pad while Air is east:** the east pool thaws a second later and Air is stranded beyond it. Recovery: Water steps back on, Air crosses. Costs time only.
- **Air is standing on a pool when Water moves:** each pool keeps its state for one second (60 ticks) after the pad changes, enough to step off a four-tile pool. A player who walks onto the wrong pool dies and respawns; the hints say which pool the pad freezes.
- The crate cannot be lost: in the one-tile loft it can only be pushed east, onto the plate against the wall.

## Shortcuts that were closed

- **Water goes to the pad first:** the pad door is shut until the loft plate is held (scripted shortcut: Water stops at the door).
- **Water lets go while Air is east:** the east pool thaws under Air (scripted: Air dies on the way back).
- **Water takes the pad before Air is home:** the west pool thaws under Air (scripted: Air dies on the way home).
- **Air glides over a pool:** both pools sit in tunnels one tile high, so nobody jumps or glides there.
- **Water reaches the loft from Air's head:** the loft floor is eleven tiles above the floor below it, and the breeze (0.9) lifts only Air.
- **Somebody holds the pad door with a body:** nobody can be in the doorway and on the pad, and Air cannot be on the loft plate itself (the crate is always between it and the plate).
- `check` reports no "can jump over door" warning; the shelf door and pad door have rock above them to row 0.

## Kinship with the campaign

Nearest is **Tidewater** (`l40_tidewater`) and this repo's freeze-pool levels (`freeze-bridge`, `freeze-invert`): a pad that freezes a pool for a partner. The difference is that here one pad drives two pools in opposite phase, so freezing is never free: every freeze is also a thaw somewhere else, and the puzzle is the order of trips around that.

## What fell short

The recorded solve is 21.4 s, under the 30 s mark; the design has one real ordering decision (Air home before Water takes the pad) and one held phase, not the eight dependent steps the hardest-third bar asks for.

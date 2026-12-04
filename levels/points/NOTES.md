# Points

**Introduces:** one freezepad wired to a normal pool and an inverted pool, so the pad is a set of railway points: whichever way Water stands, exactly one of the two pools is ice, and Air (who needs the ice) can never have both.

## The intended solution

The pools sit in tunnels one tile high (nobody jumps or glides there). The east pool is ice while Water is on the pad. The west pool is inverted: it is ice while she is off it. Each pool keeps its state for one second after the pad changes.

1. Water stays off the pad, so the west pool is ice. Air walks west across it.
2. Air rides the breeze up to the loft and pushes the crate east onto the loft plate. The pad door opens, and the crate holds it for good.
3. Air drops down the hole beside the breeze and comes home east across the west pool, still ice. (**Decision 1:** Air must be home before Water touches the pad.)
4. Water climbs the ledge, goes through the pad door and stands on the pad. The east pool freezes and the west pool thaws.
5. Air crosses east, takes its gem and jumps for the plate hung at the top of the east room. The west door latches open.
6. Air comes straight back to the middle hall while Water still holds the pad.
7. Water steps off the pad. The west pool freezes again. (**Decision 2:** off now, not earlier, and not to go home.)
8. Air crosses west and rides the breeze again. This time it steers off it through the open west door onto the shelf plate. The east door latches open.
9. Air drops down and comes home across the west pool.
10. Water takes the pad **again**. The east pool freezes. (**Decision 3:** the counter-intuitive one, back onto the pad she just gave up.)
11. Air crosses east through the east door into its exit.
12. Water leaves the pad and goes out through the pad door, which the crate still holds. She swims east through her own pool to her gem and her exit behind the east door.

Recorded solve: 37.4 s, par 100 s.

## Why each player is needed

- **Water** is the only one who can stand on the freezepad. Without her the east pool is never ice, so Air never reaches the east plate or its own exit.
- **Air** is the only one the breeze lifts, so only Air reaches the loft plate (the pad door) and the shelf plate (the east door, in front of both exits). Air is also the only one who can jump high enough for the east plate.
- `check` confirms both: neither can finish while the other idles at its exit.

## The insight

The pad does not "freeze the pool"; it *chooses* a pool. Every plate opens a door on the far side of the other pool, so Air has to zig-zag west, east, west, east. Each change of side needs the points thrown the other way before Air sets off, and never while Air is on the far side of the pool that is about to thaw.

## The interlock

Water stepping onto the pad is the step that costs. It freezes the east pool but thaws the west pool, so anything Air still has to do west, or Air itself if it is still west, is cut off for as long as she stands there. The same is true the other way when she steps off. Because the pad room has to be left at the very end, after Air is through, its door has to be held by the crate, not by a person. The one-tile loft makes sure the crate can only ever be pushed onto the plate, so it cannot be lost.

## Likely failures and how players recover

- **Water takes the pad as soon as the door opens**, while Air is still in the loft. The west pool thaws and Air is stranded west. Recovery: Water steps off, Air comes home, Water goes back. (Scripted shortcut: Air dies trying to come home.)
- **Water steps off while Air is east.** The east pool thaws behind Air. Recovery: Water steps back on. (Scripted: Air dies coming back.)
- **Water goes to her door after Air's west trip** instead of taking the pad again. The east pool stays water and Air waits. Recovery: she goes back to the pad. (Scripted: Air times out.)
- **Air standing on a pool when Water moves:** each pool keeps its state for one second, enough to step off a four-tile pool. Walking onto a pool that is already water kills Air, and it respawns. The first hint says which pool the pad freezes, and another says not to stand on a pool when she moves. Nothing in the level can be lost for good: the crate can only end on its plate, and both latched doors only ever open.

## Shortcuts that were closed

- **Water goes to the pad first:** the pad door is shut until the loft plate is held. (Scripted: Water stops at the door.)
- **Water presses the east plate herself** (she can swim east at any time), so that Air could do both west errands in one trip. The plate hangs in the top row of the east room. Air's jump reaches it with half a tile to spare; Water's falls about a third of a tile short. (Scripted: Water jumps under it six times, and the west door never opens.)
- The two pad-timing traps above, plus "Water stays off the pad", are scripted too.
- **Air glides over a pool:** both pools are in tunnels one tile high.
- **Water reaches the loft or the west shelf:** only the breeze (0.9, Air only) goes there. The loft floor is eleven tiles above the room below, and the shelf six. Water on Air's head jumps about four.
- **A body holds the pad door:** nobody can be in the doorway and on the pad. Air cannot stand on the loft plate itself, because in the one-tile loft the crate is always between Air and the plate.
- **Air reaches the west shelf from the loft:** the loft floor is solid over the shelf. The way in is only through the west door from the breeze.

## Kinship with the campaign

The nearest campaign level is **Tidewater** (`l40_tidewater`). This repo's freeze-pool levels (`freeze-bridge`, `freeze-invert`) are close too. All of them use a pad that freezes a pool for a partner. Here one pad drives two pools in opposite phase, so a freeze is never free: every freeze is a thaw somewhere else. The puzzle is the order of trips around that, and Water has to throw the points three times.

## Novelty

The invented key is `pad-is-a-points-switch`. It is built with `object-as-permanent-switch` (the crate on the loft plate) and `twist-order`.

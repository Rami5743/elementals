# Points

**Introduces:** one freezepad wired to a normal pool and an inverted pool, so the pad is a set of railway points: wherever Water stands, at most one of the two pools is ice, and Air (who needs the ice) can never have both.

## The intended solution

The pools sit in tunnels one tile high (nobody jumps or glides there). The pad lies at the far end of a signal box, a crawl one tile high behind the pad door. The east pool is ice while Water is on the pad. The west pool is inverted, and it is wired to the pad and to the whole floor of the box: it is ice only while Water is out of the box. A pool keeps its state for one second after Water changes it.

1. Water stays out of the box, so the west pool is ice. Air walks west across it.
2. Air rides the breeze up to the loft and pushes the crate east onto the loft plate. The pad door opens, and the crate holds it for good.
3. Air drops down the hole beside the breeze and comes home east across the west pool, still ice. (**Decision 1:** Air must be home before Water enters the box.)
4. Water climbs the ledge, goes through the pad door and walks the length of the box to the pad. The west pool thaws as she enters. The east pool freezes when she reaches the pad.
5. Air crosses east, takes its gem and jumps for the plate hung at the top of the east room. The west door latches open.
6. Air comes straight back to the middle hall while Water still holds the pad.
7. Water walks back out of the box. The east pool thaws a second after she leaves the pad, and the west pool freezes as she steps out of the box. (**Decision 2:** out now, not earlier, and not to go home.)
8. Air crosses west and rides the breeze again. This time it steers off it through the open west door onto the shelf plate. The east door latches open.
9. Air drops down and comes home across the west pool.
10. Water walks back along the box onto the pad **again**. The east pool freezes. (**Decision 3:** the counter-intuitive one, back to the pad she just gave up.)
11. Air crosses east through the east door into its exit.
12. Water leaves the box through the pad door, which the crate still holds. She swims east through her own pool to her gem and her exit behind the east door.

Recorded solve: 41.0 s, par 100 s.

## Why each player is needed

- **Water** is the only one who can stand on the freezepad. Without her the east pool is never ice, so Air never reaches the east plate or its own exit.
- **Air** is the only one the breeze lifts, so only Air reaches the loft plate (the pad door) and the shelf plate (the east door, in front of both exits). Air is also the only one who can jump high enough for the east plate.
- `check` confirms both: neither can finish while the other idles at its exit.

## The insight

The pad does not "freeze the pool"; it *chooses* a pool. Every plate opens a door on the far side of the other pool, so Air has to zig-zag west, east, west, east. Each change of side needs the points thrown the other way before Air sets off, and never while Air is on the far side of the pool that is about to thaw.

## The interlock

Water entering the box is the step that costs. It thaws the west pool, and the east pool only freezes once she reaches the pad, so anything Air still has to do west, or Air itself if it is still west, is cut off for as long as she is in the box. The same is true the other way when she leaves. Because the box has to be left at the very end, after Air is through, its door has to be held by the crate, not by a person. The one-tile loft makes sure the crate can only ever be pushed onto the plate, so it cannot be lost.

## Why the pad is at the end of a box

In the first version the pad stood on an open floor in a room two tiles high, and it was wired to both pools with nothing else. That had a hole, measured: Water shuffling across the edge of the pad (or hopping on it) kept **both** pools ice for as long as she liked, 899 of 899 ticks, because each move a pixel across the edge flips the pad and each pool holds for 60 ticks. Air could then cross both pools whenever it wanted, and none of Water's decisions mattered. A shorter hold does not help: a one-pixel move flips the switch every tick.

Two measured facts shaped the fix:

- A freezepad only senses the bottom 8 px of its tile, so the smallest hop on it (a 1-tick tap) lets go of it for 11 ticks. Under a solid roof one tile up, a hop lifts Water's feet 2 px, and the pad stays pressed.
- Every edge of a pad that can be walked across can be dithered across.

So the pad is now the last tile of a crawl one tile high (columns 20–27, row 14), and the seven tiles of crawl floor before it carry pads of their own (`approach_1`…`approach_7`) wired to the west pool only. This works like a railway's approach locking: the west pool thaws as Water steps into the box, and the east pool freezes only when she reaches the pad at its end. Going out, the east pool holds for a second after she leaves the pad, and the west pool freezes only when she is out of the box. The walk between the two edges is 7 tiles, 70 ticks at Water's full speed, and a pool holds for 60. So whatever she does, one pool has thawed before the other freezes, and there is a short moment while she walks when neither is ice. The one-second grace that lets Air step off a pool is still there on both sides.

Measured by a probe that drives Water through 1475 patterns of 2200 ticks each: standing still at every 2 px between the door and the pad, shuffling across both edges at every half-period from 1 to 40 ticks, laps in and out with dwells of 0 to 60 ticks, hops of every height at every position while shuffling, and 300 random input sequences. The two pools were never ice at the same time, not for a single tick. The same probe on the old layout found runs of 2200 ticks.

## Likely failures and how players recover

- **Water enters the box as soon as the door opens**, while Air is still in the loft. The west pool thaws and Air is stranded west. Recovery: Water walks out, Air comes home, Water goes back. (Scripted shortcut: Air dies trying to come home.)
- **Water leaves the box while Air is east.** The east pool thaws behind Air. Recovery: Water walks back to the pad. (Scripted: Air dies coming back.)
- **Water goes to her door after Air's west trip** instead of taking the pad again. The east pool stays water and Air waits. Recovery: she goes back to the pad. (Scripted: Air times out.)
- **Air standing on a pool when Water moves:** each pool keeps its state for one second, enough to step off a four-tile pool. Walking onto a pool that is already water kills Air, and the level restarts. The first hint says which pool the pad freezes, and another says not to stand on a pool when she moves. Nothing in the level can be lost for good: the crate can only end on its plate, and both latched doors only ever open.

## Shortcuts that were closed

- **Water throws the points back and forth to keep both pools ice** (the old hole). Closed by the box, as above. Three scripts try it while Air runs its whole route without waiting for anybody. Water straddles the edge of the pad, hopping all the while: the west pool stays water and Air drowns in it. She straddles the mouth of the box, hopping: the east pool never freezes and Air drowns in it. She runs in to the pad and straight out again, over and over: Air drowns in the west pool. On the old layout the first of these finishes the level in 39.3 s.
- **Water goes to the pad first:** the pad door is shut until the loft plate is held. (Scripted: Water stops at the door.)
- **Water presses the east plate herself** (she can swim east at any time), so that Air could do both west errands in one trip. The plate hangs in the top row of the east room. Air's jump reaches it with half a tile to spare; Water's falls about a third of a tile short. (Scripted: Water jumps under it six times, and the west door never opens.)
- The two timing traps above, plus "Water stays off the pad", are scripted too.
- **Air glides over a pool:** both pools are in tunnels one tile high.
- **Water reaches the loft or the west shelf:** only the breeze (0.9, Air only) goes there. The loft floor is eleven tiles above the room below, and the shelf six. Water on Air's head jumps about four.
- **A body holds the pad door** (`check`'s ? note): nobody can be in the doorway and on the pad, which is eight tiles further in. Holding it skips nothing anyway, since the crate holds it for good. Air cannot stand on the loft plate itself, because in the one-tile loft the crate is always between Air and the plate.
- **Air reaches the west shelf from the loft:** the loft floor is solid over the shelf. The way in is only through the west door from the breeze.

A team can also play without Water watching Air at all: Water walks in and out of the box on her own rhythm, and Air waits at each pool until it is ice. That is not a way around the points. Every crossing still happens on the one pool that Water's place sets at that moment, Air has to read the pools and time itself, and the game ends only when Water stops for good with Air already through. It is just the slow way to play.

## Kinship with the campaign

The nearest campaign level is **Tidewater** (`l40_tidewater`). This repo's freeze-pool levels (`freeze-bridge`, `freeze-invert`) are close too. All of them use a pad that freezes a pool for a partner. Here one pad drives two pools in opposite phase, so a freeze is never free: every freeze is a thaw somewhere else. The puzzle is the order of trips around that, and Water has to throw the points three times.

## Novelty

The invented key is `pad-is-a-points-switch`. It is built with `object-as-permanent-switch` (the crate on the loft plate) and `twist-order`.

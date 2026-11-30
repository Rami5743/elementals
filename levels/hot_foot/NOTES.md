# Hot Foot

**Introduces:** ice that holds Fire once. Ice counts Fire's touch per block, a third of a second in all, ever, and never forgets it, so a run of one-tile ice blocks over sludge bears Fire across exactly once and never lets him stop. The door at the far end of each run therefore has to open while he is already on the ice.

Fire + Water + Earth. Motor challenge on: two precision moments, the two runs, each a press that a partner has to make on Fire's word inside a window of about 1.8 s. Everything else waits for you.

## The machine

- **The ice runs.** Two corridors one tile high (nobody jumps or passes anybody in them), floored with one-tile ice blocks over sludge. Measured: a full-speed crossing costs Fire 17 of each block's 20 ticks; a second crossing, or a pause of three ticks, melts the block under him. Water and Earth are never touched by it: they walk the ice, wait on it and cross it as often as they like.
- **Run A** (lower, 12 blocks) goes from the west tower to the east hall. Its door is at the **east** end and opens only while the boulder is on the scale **and** the east button's 112-tick timer runs. Its west mouth is a two-tile pit under a one-way lid: you drop in from the yard and nobody can climb back out, so A only ever goes east.
- **Run B** (upper, 11 blocks) goes from a shelf in the east hall back to the west tower. Its door is at the **west** end, on the top button's 104-tick timer.
- **The buttons** each stand on a trapdoor wired to the same timer, so pressing drops the presser: Earth into a channel under the east hall, Water down the tower onto a ledge. Neither can press again until they have climbed back, which takes longer than the timer. A full run takes Fire about 2 s, longer than either timer, so the door ahead of him cannot be opened before he sets off and still be open when he arrives.
- **The high road** (Earth's only way east): the west tower's ledges, a pool Water freezes from a pad in the yard (frozen 5 s after she steps off), then a mud trench under a one-tile roof, then the east loft. Fire and Water die in the mud; Earth cannot cross the pool unfrozen. There is no way back up from the east hall to the loft.
- **The boulder** sits at the west end of the loft. Earth pushes it the length of the loft into a hole; it lands on the scale in the east hall, the second key of door A.
- **The ice wall** (the level's one element barrier) stands between the east hall and the corner where door A comes out and the step up to run B's shelf is. Fire melts it from the corner; until then Earth, who lands on the hall side, cannot reach the shelf.
- **Doors home:** all three are in the west yard.

## The intended solution

1. **Water freezes the pool** by standing on the pad in the yard. **Earth climbs the tower and takes the high road** over the ice and through the mud (Earth's gem is in the mud), into the east loft.
2. **Earth pushes the boulder** the length of the loft into the hole and drops after it, landing on the stone, now on the scale. Earth walks to the east button and stands on its trapdoor. Meanwhile Water climbs the tower and swims out for her gem over the pool.
3. **Fire drops into the pit** at the mouth of run A and **sets off before the door is open.** Once he is on his way, Earth presses (any time from 0.2 s to 2 s after Fire leaves). Door A opens in front of him; Earth drops into the channel under the hall and climbs back out.
4. **Fire melts the ice wall** from the corner, crosses the hall, climbs onto the boulder on the scale for his gem (it is out of reach from the floor), and goes up the step to the shelf at the east end of run B.
5. **Water climbs onto the top button's trapdoor.** **Fire sets off along run B**, and Water presses once he is on his way (again about 0.15 s to 1.9 s after he leaves). Door B opens ahead of him; Water drops onto the ledge below. Fire comes out at the top of the tower, drops into the yard and goes home.
6. **Earth comes home over run B.** Earth goes up the step to the shelf and walks the upper run to door B. Earth may wait on the ice as long as it likes. Water climbs back to the button and presses; Earth comes out into the tower and goes home, and Water drops through the ledge into her door.

The recorded solution takes 30.5 s; par is 90 s.

## Why each player is needed

- **Fire** is the only one who melts the ice wall, without which Earth cannot reach run B and the way home.
- **Earth** is the only one who reaches the east side before Fire does (the mud is Earth's), so the only one who can press the east button; and the only one who can push the boulder that is the door's second key. The boulder is needed because Earth cannot stand on the scale and press the button at once: they are six tiles apart.
- **Water** is the only one who freezes the pool, without which Earth never gets east; and the only one left in the west to press the top button for Fire and Earth coming home.

## The insight

The ice does not stop Fire: it stops him from **waiting**. So a door at the end of a run has to be opened behind his back, and the button's timer is shorter than the run on purpose: if Fire waits until he sees the door open, it shuts in his face and the last blocks melt under him. Fire goes first, the partner presses on his word.

The second half: each run carries Fire once. Run B looks like the easy way east, because its door is at the west end, behind you on the way out, so there is no timing at all. But it is the only run that leads home (run A ends in a pit), and the way back over it is spent ice.

## Likely failures and how players recover

- **Fire waits for the door to open and then runs** (the obvious plan): it shuts in front of him, the last block melts, Fire dies and the level restarts. Scripted below. Waiting at the mouth itself is safe; the pit floor is rock.
- **The partner presses too early or too late:** the same, a restart. The buttons cannot be pressed twice in one window (the trapdoor drops the presser), so this is a coordination moment, not a hold-the-button one. A checkpoint stands in the corner where run A comes out.
- **Fire goes east over run B** (the tempting plan: Water presses, Fire hops up into the mouth from the yard and walks out with the door behind him): he gets east easily, but run B is now spent and run A only goes east, so Fire cannot get home. Stepping back onto the spent ice is a restart (scripted below), and that is the recovery.
- **Earth gets onto run B before Fire:** Fire must never be behind Earth on the ice. Earth is slower, Fire would be stopped behind it and burn through. Earth should wait on the shelf. If Earth is already on the ice, it can wait at door B as long as it likes; Water opens door B for Earth first and then climbs back for Fire.
- **Water runs run A east with Fire:** nobody is left in the west to press the top button. Fire can restart by stepping onto spent ice.
- **Water leaves the pad while Earth is still on the pool:** the pool stays frozen for 5 s after she steps off, plenty for Earth to cross; leaving earlier than that is a restart (Earth drowns).
- **Earth presses before the boulder is down:** nothing happens (door A needs the scale too), and Earth drops into the channel and climbs back.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **Fire waits until door A is open, then runs.** Fire dies on the last block in front of the shut door (x 20.3): the run is longer than the timer.
- **Fire follows Earth over the high road** while Water holds the pool frozen: Fire dies in the mud.
- **Fire goes out over the upper run (its door behind him) and comes home over it again.** He gets in from the yard with a short hop and walks east over run B with no timing at all, but when he turns for home the first spent block melts under him at once.
- Not scripted, checked by hand: run A's west end is a two-tile pit under a one-way lid (Fire's jump is 2.7 tiles but the lid is 3 tiles above the pit floor), so nobody comes back west over run A. Both runs are one-tile corridors with rock above, so nobody jumps a door or rides a partner over the ice. Earth cannot hold door A with its body, because pressing drops it into the channel, and climbing out and walking back takes longer than the timer. The boulder can only be pushed east along the two-tile loft (nobody hops it there) and only falls into the one hole, onto the scale. Nobody climbs from the east hall back to the loft (eight tiles, even from the boulder).
- For `tools/audit.mjs`: it counts every `ice` entity as an element barrier and so reports 24. Twenty-three of them are the floor blocks of the two runs, which bar nobody (everyone walks them, Fire included). They have to be separate one-tile blocks: a two-tile block costs a full-speed run 27 ticks, more than its 20. The one barrier is the ice wall.
- Not closed, and not a shortcut: Earth could stand in door B's doorway and hold it for Fire, stepping out as he arrives. That swaps Water's press for Earth's step, the same precision moment.

## Kinship with the campaign

The nearest campaign level is **Relay** (l60: each of you holds a bridge for someone, then runs when they press). There the bridge stays while it is held and the runner waits for it. Here nothing is held: Fire cannot wait, so the press comes *after* he sets off, timed to his run. **Thin Ice** (l39) and this repo's **Drawbridge** use bridges that disappear, but they are melted or eaten from outside. This ice is a floor whose wear is Fire's own, and it keeps that wear: it is why there are two runs and why the easy one is the trap. In this repo, **The Drop** puts a button on its presser's trapdoor too; there the drop is the puzzle, here it only makes each press a single press.

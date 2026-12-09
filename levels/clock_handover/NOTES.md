# Clock Handover

**Introduces:** a crossing whose wind runs on a clock on *each* side of it, each clock standing in one element's own pool, so whoever keeps the wind for the others can never ride it, and can only follow while somebody already over keeps the far clock for them: the clock changes hands at every crossing, and round the ring the one who was last everywhere has to be first into the last room.

Fire + Water + Air. Motor: one beat (Air's sprint up her own lift), with a window measured below.

## The map

Four rooms stacked down the right side, joined by three wind shafts, and a start hall bottom-left.

- **The lift** (start hall to the top corridor, 14 tiles of 2.7 gale) blows only while **Air's clock** runs.
- **Drop 1** (corridor to the pool room), **drop 2** (pool room to the fire hall) and **drop 3** (fire hall to the vault) are short gales that blow *unless* a clock runs: they hold anyone at the brink, and drop you through only while one of their clocks is wound. Drop 1 stills on Air's or Water's clock, drop 2 on Water's or Fire's, drop 3 on Fire's or Air's second clock.
- Every clock is a **timed button in a one-deep pit of its owner's liquid against a wall**: mist (Air, start hall), water (Water, pool room), lava (Fire, fire hall), mist again (Air, vault). Only the owner can stand in the pit, and the wall stops anyone overhanging the edge from reaching the button. A fresh press winds a clock back to full (the sign in the start hall says so): Air's lift clock runs 345 ticks, the others 90.
- Every drop hole lies under a one-tile roof, so nobody arrives at one faster than a walk (a Fire jumping into a two-tile gale would fall through it).
- Each keeper's pit is far from the drop it keeps for others (Water 14 tiles from drop 2, Fire 19 from drop 3) and the corridor is long, so no keeper can press their own clock and make their own crossing on it, except Air on the lift, which is the motor beat.

## The intended solution

1. **Air keeps the lift.** She stands in her mist pit pressing while Fire and Water ride up, run the one-tile corridor and fall through drop 1 (her clock also stills it).
2. **Water goes to her pool and keeps drop 1 and drop 2.** Fire, after a jump for his gem over the pool room, falls on through drop 2 and goes to his lava.
3. **Air winds her clock one last time and races it.** Out of the pit, along the hall, into the lift and up to the corridor before the 345 ticks run out (optionally steering left at the top into the niche for her gem). She is far too slow to beat the clock to drop 1, which is blowing again when she gets there; Water's clock stills it, and drop 2.
4. **Fire keeps drop 2 and drop 3 from his lava.** Water comes down drop 2, takes her gem from the headroom beside Fire's post, and she and Air go on down drop 3 into the vault.
5. **Air, first into the vault, keeps drop 3 for Fire** from her second mist pit. Fire, who could not reach drop 3 on his own clock, comes down last.
6. Everyone to their door.

The recorded solution takes 30.8 s (par 65 s: twice the solution, rounded up to 5 s).

## Why each player is needed

- **Air** is the only one who can wind the lift (mist pit), so she must start it and must be the last up; she is also the only one who can stand in the vault's mist pit, so she is the only possible keeper below Fire.
- **Water** is the only one who can stand in the pool room's pit, so she is the only keeper of drop 1 for Air, and (with Fire) of drop 2.
- **Fire** is the only one who can stand in the lava pit in the fire hall, so he is the only keeper of drop 3 from above, and the only keeper of drop 2 from below once Water has to leave her pool.

Three keepers, four clocks, and each player keeps at least once and is kept for at least once. Swap any two elements and a pit is in the wrong liquid.

## The insight

**The keeper is always last.** Whoever winds a wind can never ride it, so every crossing ends with its keeper waiting for somebody already over to keep the far clock for them. That forces the whole order: Water must be over the first drop before Air, and over the second after Fire; Fire must be down before Water and last into the vault; and Air, last up the lift and last over the first drop, has to be **first** into the vault, because the last keeper (Fire) needs somebody below him, and only Air has a pit down there.

Water's single button is the far clock of one crossing (drop 1, for Air) and the near clock of the next (drop 2, for Fire and Air): she is the hinge of the ring.

## The motor beat (measured)

Air's last press of the lift clock (345 ticks) and her run to the corridor. Measured with a probe that presses, waits `d` ticks in the pit and then sprints (Fire and Water already gone):

- without the gem the sprint takes **235 ticks**, and Air can leave the pit up to **126 ticks (2.1 s)** after the press and still make it;
- through the gem niche the sprint takes **257 ticks**, and she can leave up to **92 ticks (1.5 s)** late.

A miss costs one clock and nothing else: the lift dies under her, she falls back into the start hall unhurt (a shaft with no wind is just a shaft), and presses again (recovery case 1). Fire and Water wait across: drop 1 holds Water's clock for whenever Air arrives. Air also cannot beat her clock to drop 1: measured from a single press, she reaches it about 75 ticks after it has started blowing again (81 with Fire and Water running the one-tile corridor ahead of her, who on that same single press were left hovering over drop 1 too).

## Likely failures and how players recover

All four are played by `recovery.mjs` (from the kit folder: `node levels/clock_handover/recovery.mjs`), each mistake followed by the level's own companion steps, and each wins.

1. **Air is late on her sprint** (dawdles 180 ticks after the press): the lift stops with her nine tiles up, she falls back unhurt, presses again and makes it. Won at 40.6 s.
2. **Water goes down drop 2 on Fire's clock before Air is over drop 1.** Air hovers over drop 1, which only Air's or Water's clock can still. Fire stops winding, drop 2 blows again, Water jumps into it from below and is carried back up into the pool room, and winds for Air as she should have. Won at 36.7 s.
3. **Air hangs back in the fire hall** to be last again: nothing is lost, Fire keeps winding until she goes down, and she keeps the last drop from the vault. Won at 30.8 s (Water's gem detour hides the wait).
4. **Fire lets his clock lapse** while Water is walking to drop 2: the gale comes back on and holds her at the brink (a blowing drop is a floor, never a fall), Fire winds again, she goes. Won at 32.0 s.

Also unwinnable states: none. A gale that is not blowing is a way back, and a gale that is blowing lifts anyone who jumps into it from below, so every room can be left in both directions by somebody, and every clock's owner can always get back to their pit. Everybody upstairs with Air's clock run out simply falls back down the lift. No step on any route is deadly: the only liquids are the four one-deep pits in dead ends against walls, and every pool has rock between it and the room below.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`), each fails in `check` for the stated reason:

- **Air beats her own clock past drop 1** (Water does not wind for her): Air ends hovering over the blowing drop 1 at (35.7, 2.0); her clock has run out about 75 ticks before she gets there.
- **Water winds her own way down drop 2** (Fire stays below without keeping): one press, and she is 14 tiles from the drop on a 90-tick clock; she ends waiting at the brink of drop 2.
- **Fire winds his own way down drop 3** (Air goes home instead of keeping): 19 tiles on a 90-tick clock; Fire never reaches the vault.

`check` prints **no ? notes**: there are no doors, and a gale cannot be held open by standing under it, which is why the crossings are winds rather than gates. Head-stacks reach nothing: the lift is 14 tiles, the drops go down, and every pit button needs its owner standing in the liquid; a partner on the owner's head is only ever beside an owner who could press it anyway. Air cannot glide past a blowing drop (it lifts her) or climb the lift without it.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (`feed-the-engine-mid-ride`): a machine that runs a moment after each touch, re-armed by its rider. Here the rider never re-arms anything: a keeper who rides loses the wind, so the re-arming is handed to a partner on the far side, and the level is about who that partner can be. The nearest levels in this repo are **Clockwinder** (3p: the winder of one lift's clock never rides it; one machine, one winder, lap by lap) and **Windfall Relay** (a draught that has to stop before anyone can go down). Clock Handover has no single winder: four clocks on three crossings, each clock owned by an element's pool, each crossing kept from both sides, and the puzzle is the order the ring forces, with Air last on every crossing but the last one, where she must be first. What I tried to invent first was the cross-wired gates of the concept commit (a near gate on one clock, a far gate on two); doors let a partner hold the far gate with their head and made the keeper pointless, which is what pushed the crossings to winds.

The novelty check passes as **invented** (`keeper-is-wound-across-by-the-first-over`). It warns that the core tag shares the words "last" and "first" with Understudy's; Understudy is a stand-in carried back to a doorman over a float, nothing to do with clocks or winds.

## Weak spots, honestly

- The solve is **30.8 s**, at the bottom of the 30-40 s aimed at. The time is the ring itself (three handovers and the lift) plus Water's gem detour in the fire hall while Fire waits at his clock; nothing else was lengthened.
- Every keeping is the same action (stand in your pit, press now and then); what changes between the phases is which way the wind works (a lift you need blowing, then drops you need stilled) and who keeps, not what the keeper's hands do.
- Air's keeping on the lift is only just needed: Fire and Water racing up from the spawn on one press of hers reach drop 1 a moment after it blows again (measured: Fire left hovering over it). A quicker pair might squeeze through; it would change nothing, since Water still has to wind drop 1 for Air.

## Review checklist, items 12-16

- **12, gates held with a head:** there are no doors, so nothing to hold; `check` lists no ? notes. A blowing drop lifts whoever stands in it, a stilled one drops them, and nobody can hold either state.
- **13, a rider goes where only the carrier should:** the only places that are one element's alone are the four pits. A partner on the owner's head in a pit may reach that pit's button (a body above a one-deep pit can overlap its row by a pixel or two), but only while the owner, who can press it anyway, is standing there: it moves no keeper anywhere. There is no liquid to be ferried over.
- **14, plates on one-way ledges:** no plates and no ledges.
- **15, too long or too abstract:** 30.8 s; timed buttons, updrafts and liquid pits are all campaign furniture, and the sign states the one rule (a fresh press winds a clock full).
- **16, nothing to do but the solution:** the wrong ideas come first and fail visibly: Air trying to come up with the others on one press (she ends hovering over drop 1), Water going down early (Air stranded until Water rides the gale back up), Air hanging back to be last again (Fire can never get down on his own clock), and Fire trying his own clock for drop 3 (19 tiles in 1.5 s).

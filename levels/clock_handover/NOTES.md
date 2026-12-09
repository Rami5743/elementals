# Clock Handover

**Introduces:** a crossing whose wind runs on clocks on *both* sides of it, each clock in a place only one element can stand, so whoever keeps the wind for the others can never ride it and can only follow while somebody already over keeps the far clock; and a last drop that wants **two clocks at once**, so the vault is entered on overlapping clocks in a fixed order: the one who was last everywhere goes first, and the last keeper has to wind his own clock and race it through two drops while the first one keeps hers.

Fire + Water + Air. Motor: two beats (Air's race up her lift, Fire's race through the last two drops), windows measured below.

## The map

A start hall bottom-left; above and to the right, four rooms joined by wind shafts.

- **The lift** (start hall to the one-tile corridor at the top, 14 tiles of 2.7 gale) blows only while **Air's turbine** runs: on while Air touches it and for 300 ticks after she lets go. The turbine stands at the far left of the hall, twelve tiles from the lift.
- **Drop 1** (corridor to the pool room) and **drop 2** (pool room to the fire hall) are short gales that blow, holding anyone at the brink, *unless* one of their clocks runs: drop 1 stills on Air's or Water's clock, drop 2 on Water's or Fire's.
- **Drop 3** (fire hall to the vault) stills only while **two** of Water's, Fire's and Air's vault clock run at once (the sign beside it says so).
- The other clocks are **timed buttons in one-deep pits of their owner's liquid against a wall**: water (Water, the pool room's left nook, 60 ticks), lava (Fire, the pool room's right end, 320 ticks), mist (Air, the vault's left end, 90 ticks). Only the owner can stand in a pit, and the wall stops anyone overhanging the edge from reaching the button. A fresh press winds a clock back to full (sign in the start hall).
- Every drop hole lies under a one-tile roof, so nobody reaches one faster than a walk (a Fire jumping into a two-tile gale would fall through it). Every pit has rock under it.

## The intended solution

1. **Air keeps the lift** by standing at her turbine while Fire and Water walk into the lift, ride up, run the corridor and fall through drop 1 (her clock stills it too).
2. **Water walks to her pool in the left nook**, over drop 2 while it still blows (nobody is winding it yet), and keeps drops 1 and 2. **Fire waits until Water is at her pool**, then goes to his lava at the right end (a jump for his gem on the way) and keeps too.
3. **Air lets go of the turbine and races its clock**: twelve tiles along the hall, up the lift (optionally into the niche at the top for her gem). By the time she reaches drop 1 her clock has run out and it blows again; Water's clock stills it, and drop 2.
4. **Water and Fire both keep, and Air goes first into the vault**: drop 3 stills only on two clocks, and only those two can be running. Air walks to her mist pit at the vault's far left.
5. **Air keeps her vault clock; Fire keeps his.** Water leaves her pool and goes down drop 2 (Fire's clock) and drop 3 (Fire's and Air's), taking her gem in the vault.
6. **Fire winds his clock one last time and races it**: out of his lava, ten tiles to drop 2 (his clock stills it), down, eight tiles along the fire hall to drop 3 (his clock and Air's), down. The second motor beat.
7. Everyone to their door.

The recorded solution takes **30.1 s** (par 65 s, twice the solution rounded up to 5 s). No gem lies on the critical path.

## Why each player is needed

- **Air** is the only one who can turn the turbine, so she must start the lift and must be the last up; she is the only one who can stand in the vault's mist pit, so she is the only possible second clock for Water's and Fire's last drop.
- **Water** is the only keeper of drop 1 for Air, and her clock is one of the two that send Air into the vault.
- **Fire** is the only keeper of drop 2 for Water, and his clock is the other one that sends Air, and one of the two that send Water. He ends by beating his own clock through two drops.

Swap any two elements and a pit or the turbine belongs to the wrong one.

## The insight

**The keeper is always last, and the last drop wants two keepers.** Whoever winds a wind can never ride it, so every crossing ends with its keeper waiting for somebody already over. The last drop needs two clocks running at once, so the vault can only be entered in one order: Air first (Water and Fire still at their posts, the only time both are), Water second (Fire above, Air below), Fire last, on his own clock and Air's. Air, last up the lift and last over the first drop, has to be first into the vault. Water's one button is the far clock of the first drop and the near clock of the second; and because Fire's clock stills the drop Water has to walk over to reach her pool, Fire must not start winding until she is there.

## The motor beats (measured)

Measured with a probe that lets go (or presses), waits `d` ticks, then runs:

- **Air's race up the lift** (turbine, 300 ticks after she lets go): the run takes **210 ticks**, so she can set off up to **99 ticks (1.65 s)** late; through the gem niche the run takes **239 ticks**, and the probe still made it up to 111 ticks late (the niche keeps her inside the column at the top).
- **Fire's race through the last two drops** (his clock, 320 ticks, with Air keeping hers): the run takes **221 ticks**; he can set off up to **96 ticks (1.6 s)** late.

A miss costs one clock and a climb, never more: the lift dies and drops Air unhurt back into the start hall (a shaft with no wind is just a shaft); a drop that blows again holds Fire at its brink, and if that is the last one he jumps back up the second drop's wind to rewind his clock (recovery cases 1 and 5).

## Air's keeping is strictly needed

Scripted as a shortcut: Fire and Water already stand in the lift's foot when Air touches the turbine once and races up behind them. Drop 1 starts blowing again with the leading runner (Fire) still about four and a half tiles short, about **45 ticks (0.75 s)** too late, and all three end hovering over it. (The margin was about 90 ticks when the turbine stood beside the lift; moving it twelve tiles away for the longer race halved it.) Air cannot beat her own clock to drop 1 either (shortcut B), so the lift needs Air's keeping and drop 1 needs Water's.

## Likely failures and how players recover

All five are played by `recovery.mjs` (`node levels/clock_handover/recovery.mjs` from the kit folder), each mistake followed by the level's own companion steps, and each wins.

1. **Air dawdles** 150 ticks between her turbine and the lift: the lift dies under her mid-climb, she falls back unhurt and goes again. Won at 37.8 s.
2. **Water goes down drop 2 on Fire's clock before Air is in the vault.** Air is left waiting at a drop only Water's clock can still for her. Fire stops winding, drop 2 blows again, Water jumps into it from below and is carried back up, and returns to her pool. Won at 33.5 s.
3. **Air hangs back in the fire hall** to be last again: Water and Fire keep winding until she goes; nothing is lost. Won at 36.0 s.
4. **Fire winds as soon as he reaches his lava**, before Water has walked over drop 2 to her pool: the drop stills under her and she falls into the fire hall. He stops, it blows again after his clock runs down, she rides it back up and goes on to her pool. Won at 59.3 s (his long clock is the cost).
5. **Fire dawdles after his last press**: the last drop blows again before he reaches it and holds him at the brink; he jumps back up the second drop's wind, rewinds, and races again. Won at 45.3 s.

No unwinnable state: a gale that is still is a way down, a gale that blows lifts anyone who jumps into it from below, and everybody upstairs whose clock has run out simply falls back down the lift. No deadly step: the only liquids are the three one-deep pits in dead ends against walls, none of them on anyone else's path or at the foot of a shaft, and Air's lift clock is a turbine, not a pit (an earlier draft had a mist pit beside the lift's foot and a Water falling down the dead lift drifted into it).

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`); each fails in `check` for the stated reason:

- **Fire and Water race the lift and corridor on a single touch of Air's turbine**: all three end hovering over drop 1 (above).
- **Air beats her own clock past drop 1** (Water does not wind for her): Air ends hovering over drop 1.
- **One clock is enough for the last drop** (Water stops winding once Air is past drop 2): Air hovers over drop 3 on Fire's clock alone. Water's clock is 60 ticks and drop 3 is eight tiles from drop 2, so the tail of her last press cannot cover Air's walk.
- **Water winds her own way down drop 2**: one press, ten tiles on a 60-tick clock; she never gets through.
- **Fire races his own clock to the last drop with nobody keeping a second** (Air keeps only until Water is in): drop 3 never stills on his clock alone; he is held at its brink.

`check` prints **no ? notes**: there are no doors, and a gale cannot be held open by standing under it, which is why every crossing is a wind rather than a gate. Head-stacks reach nothing: the lift is 14 tiles, the drops go down, and a partner on a pit owner's head is only ever beside an owner who could press the button anyway.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (`feed-the-engine-mid-ride`): a machine that runs a moment after each touch, re-armed by its rider. Here a keeper who rides loses the wind, so the re-arming is handed to a partner on the far side, and the last drop wants two partners at once. The nearest levels in this repo are **Clockwinder** (3p: one lift's winder never rides it; one machine, one winder) and **Windfall Relay** (a draught that must stop before anyone can go down). What I tried to invent first was a pair of cross-wired gates (a near gate on one clock, a far gate on two); with doors, a partner holds the far gate with their head and the keeper is pointless, which pushed every crossing to a wind.

The novelty check passes as **invented** (`keeper-is-wound-across-by-the-first-over`). It warns that the core tag shares the words "last" and "first" with Understudy's; Understudy is a stand-in carried back to a doorman over a float, nothing to do with clocks or winds.

## Review checklist, items 12-16

- **12, gates held with a head:** no doors; no ? notes.
- **13, a rider goes where only the carrier should:** the only one-element places are the turbine and the three pits; a partner on a pit owner's head is beside an owner who can press anyway. No liquid to be ferried over.
- **14, plates on one-way ledges:** none.
- **15, too long or too abstract:** 30 s; turbines, timed buttons, updrafts and liquid pits are campaign furniture, and the two signs state the two rules.
- **16, nothing to do but the solution:** the wrong ideas come first and fail visibly: everyone up on one touch, Fire winding before Water has reached her pool, Water going down early, Air hanging back to be last again, Fire trying the last drop on his own clock.

## Weak spots, honestly

- **30.1 s**: over the 30 s floor, short of the 32 s aimed at. The length is the two races and the handovers; nothing waits on a gem.
- The single-touch race fails by about 45 ticks (0.75 s), not more: the farther turbine that lengthens Air's race also shortens that margin.
- Keeping is still mostly standing and pressing; the actions beyond that are the two races, the order the two-clock drop forces, and Fire holding off until Water has crossed his drop.

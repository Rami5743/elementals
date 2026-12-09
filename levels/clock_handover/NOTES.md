# Clock Handover

**Introduces:** a crossing whose wind runs on clocks on *both* sides of it, each clock in a place only one element can stand, so whoever keeps the wind for the others can never ride it and can only follow while somebody already over keeps the far clock; and a last drop that wants **two clocks at once**, so the vault is entered on overlapping clocks in a fixed order: the one who was last everywhere goes first, and the last keeper has to wind his own clock and race it while the first one keeps hers.

Fire + Water + Air. Motor: two beats (Air's race up her lift, Fire's race to the last drop), windows measured below.

## The map

A start hall bottom-left, and four rooms stacked down the right, joined by wind shafts.

- **The lift** (start hall to the one-tile corridor at the top, 14 tiles of 2.7 gale) blows only while **Air's turbine** runs: on while Air touches it and for 220 ticks after she lets go. It stands right of the lift's foot, so nothing anyone does at the lift can drop them into anything.
- **Drop 1** (corridor to the pool room) and **drop 2** (pool room to the fire hall) are short gales that blow, holding anyone at the brink, *unless* one of their clocks runs: drop 1 stills on Air's or Water's clock, drop 2 on Water's or Fire's.
- **Drop 3** (fire hall to the vault) stills only while **two** of Water's, Fire's and Air's vault clock run at once (the sign beside it says so).
- The other clocks are **timed buttons in one-deep pits of their owner's liquid against a wall**: water (Water, pool room, 60 ticks), lava (Fire, fire hall, 180 ticks), mist (Air, vault, 90 ticks). Only the owner can stand in a pit, and the wall stops anyone overhanging the edge from reaching the button. A fresh press winds a clock back to full (sign in the start hall).
- Every drop hole lies under a one-tile roof, so nobody reaches one faster than a walk (a Fire jumping into a two-tile gale would fall through it). Every pool has rock between it and the room below.

## The intended solution

1. **Air keeps the lift** by standing at her turbine while Fire and Water ride up, run the corridor and fall through drop 1 (her clock stills it too).
2. **Water goes to her pool and keeps drops 1 and 2.** Fire falls through drop 2 and goes to his lava, taking his gem on the way.
3. **Air lets go of the turbine and races its clock up the lift** (optionally into the niche at the top for her gem). By the time she reaches drop 1 her clock has run out and it blows again; Water's clock stills it, and drop 2.
4. **Water and Fire both keep, and Air goes first into the vault**: drop 3 stills only on two clocks, and only those two can be running.
5. **Air keeps her vault clock; Fire keeps his.** Water leaves her pool and goes down drop 2 (Fire's clock) and drop 3 (Fire's and Air's), and takes her gem at the far end of the vault.
6. **Fire winds his clock one last time and races it to drop 3** while Air keeps hers: the only two clocks left are his and hers. His pit is 7 tiles from the drop, on a 180-tick clock: the second motor beat.
7. Everyone to their door.

The recorded solution takes **27.0 s** (par 55 s, twice the solution rounded up to 5 s).

## Why each player is needed

- **Air** is the only one who can turn the turbine, so she must start the lift and must be the last up; she is the only one who can stand in the vault's mist pit, so she is the only possible second clock for Water's and Fire's last drop.
- **Water** is the only keeper of drop 1 for Air, and her clock is one of the two that send Air into the vault.
- **Fire** is the only keeper of drop 2 for Water, and his clock is the other one that sends Air, and one of the two that send Water. He ends by beating his own clock.

Swap any two elements and a pit or the turbine belongs to the wrong one.

## The insight

**The keeper is always last, and the last drop wants two keepers.** Whoever winds a wind can never ride it, so every crossing ends with its keeper waiting for somebody already over. The last drop needs two clocks running at once, so the vault can only be entered in one order: Air first (Water and Fire still at their posts, the only time both are), Water second (Fire above, Air below), and Fire last, on his own clock and Air's. Air, last up the lift and last over the first drop, has to be first into the vault; Water's one button is the far clock of the first drop and the near clock of the second.

## The motor beats (measured)

Measured with a probe that lets go (or presses), waits `d` ticks, then runs:

- **Air's race up the lift** (turbine, 220 ticks after she lets go): the run takes **113 ticks**, so she can set off up to **124 ticks (2.1 s)** late; through the gem niche it takes **141 ticks**, and she can set off up to **92 ticks (1.5 s)** late.
- **Fire's race to the last drop** (his clock, 180 ticks, with Air keeping hers): the run takes **89 ticks**; he can set off up to **90 ticks (1.5 s)** late.

A miss costs one clock, never more: the lift dies and drops Air unhurt back into the start hall (a shaft with no wind is just a shaft), and a drop that blows again holds Fire at the brink. Both try again at once (recovery cases 1 and 5).

## Air's keeping is strictly needed

A single touch of the turbine cannot carry Fire and Water: scripted as a shortcut with both already standing in the lift's foot when Air touches it once and races up behind them, drop 1 starts blowing again with the leading runner (Fire) still about nine tiles short; he arrives about **90 ticks (1.5 s)** too late, and all three end hovering over it. Air cannot beat her own clock to drop 1 either (shortcut B), so the lift needs Air's keeping and drop 1 needs Water's.

## Likely failures and how players recover

All five are played by `recovery.mjs` (`node levels/clock_handover/recovery.mjs` from the kit folder), each mistake followed by the level's own companion steps, and each wins.

1. **Air dawdles** 200 ticks between her turbine and the lift: the lift dies under her, she falls back unhurt and goes again. Won at 31.6 s.
2. **Water goes down drop 2 on Fire's clock before Air is in the vault.** Air is left waiting at a drop only Water's clock can still for her. Fire stops winding, drop 2 blows again, Water jumps into it from below and is carried back up into the pool room, and winds. Won at 32.1 s.
3. **Air hangs back in the fire hall** to be last again: Water and Fire keep winding until she goes; nothing is lost. Won at 33.0 s.
4. **Fire lets his clock lapse** while Water walks to drop 2: the gale comes back on and holds her at the brink, Fire winds again, she goes. Won at 27.0 s.
5. **Fire dawdles after his last press**: drop 3 blows again before he reaches it and holds him at the brink; he goes back, winds, and races again. Won at 31.4 s.

No unwinnable state: a gale that is still is a way down, a gale that blows lifts anyone who jumps into it from below, and everybody upstairs whose clock has run out simply falls back down the lift. No deadly step: the only liquids are the three one-deep pits in dead ends against walls, and Air's lift clock is a turbine, not a pit, so nothing waits at the lift's foot for someone falling down it (an earlier draft had a mist pit there and a falling Water drifted into it).

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`); each fails in `check` for the stated reason:

- **Fire and Water race the lift and corridor on a single touch of Air's turbine**: all three end hovering over drop 1 (see above).
- **Air beats her own clock past drop 1** (Water does not wind for her): Air never gets past the turbine-to-drop-1 run; Fire and Water wait below.
- **One clock is enough for the last drop** (Water stops winding once Air is past drop 2): Air hovers over drop 3 on Fire's clock alone. Water's clock is 60 ticks and drop 3 is 8 tiles from drop 2, so the tail of her last press cannot cover Air's walk.
- **Water winds her own way down drop 2**: one press, 14 tiles on a 60-tick clock; she waits at the brink.
- **Fire races his own clock to drop 3 with nobody keeping a second** (Air goes home): drop 3 never stills on one clock.

`check` prints **no ? notes**: there are no doors, and a gale cannot be held open by standing under it, which is why every crossing is a wind rather than a gate. Head-stacks reach nothing: the lift is 14 tiles, the drops go down, and a partner on a pit owner's head is only ever beside an owner who could press the button anyway.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (`feed-the-engine-mid-ride`): a machine that runs a moment after each touch, re-armed by its rider. Here a keeper who rides loses the wind, so the re-arming is handed to a partner on the far side, and the last drop wants two partners at once. The nearest levels in this repo are **Clockwinder** (3p: one lift's winder never rides it; one machine, one winder) and **Windfall Relay** (a draught that must stop before anyone can go down). What I tried to invent first was a pair of cross-wired gates (a near gate on one clock, a far gate on two); with doors, a partner holds the far gate with their head and the keeper is pointless, which pushed every crossing to a wind.

The novelty check passes as **invented** (`keeper-is-wound-across-by-the-first-over`). It warns that the core tag shares the words "last" and "first" with Understudy's; Understudy is a stand-in carried back to a doorman over a float, nothing to do with clocks or winds.

## Review checklist, items 12-16

- **12, gates held with a head:** no doors; no ? notes.
- **13, a rider goes where only the carrier should:** the only one-element places are the turbine (Air touches it, whoever she carries does not count) and the three pits; a partner on a pit owner's head is beside an owner who can press anyway. No liquid to be ferried over.
- **14, plates on one-way ledges:** none.
- **15, too long or too abstract:** 27 s; turbines, timed buttons, updrafts and liquid pits are campaign furniture, and the two signs state the two rules.
- **16, nothing to do but the solution:** the wrong ideas come first and fail visibly: everyone up on one touch, Water going down early, Air hanging back to be last again, Fire trying the last drop on his own clock.

## Weak spots, honestly

- **27.0 s**, under the 30 s aimed at (and well under the coordinator's 35). The earlier 30.8 s leaned on a gem detour on the critical path; the gems are now all off it (Air's is an optional extra in her race, Water's is taken while Fire races, Fire's on his way to his lava), and turning Air's lift clock into a turbine beside the lift shortened her run. Nothing was added just to take time.
- Keeping is still mostly standing and pressing; the actions beyond that are the two races and the order the two-clock drop forces.

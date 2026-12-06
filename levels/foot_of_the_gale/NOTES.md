# Foot of the Gale

**Introduces:** a gale whose foot plate sits in a little gust of its own, so the only player who can keep the wind on for the others is Earth, the one player no gale will ever carry.

Group: Fire + Water + Earth + Air. Motor challenge on (two timed rides; see *Motor*).

## The intended solution

The level climbs two gales (updrafts) and then drops down a third.

1. **Gale 1 (strength 2.0, lifts Fire, Water and Air, never Earth).** It blows while its foot plate is held or while Water's clock upstairs runs. The plate is in an alcove at the foot with a small gust over it: Fire, Water and Air are lifted off it at once and hover, never touching the plate. Earth stands on it as if the air were still. So Earth holds the plate, and **Fire and Water** ride up; Water steers right onto the ledge, Fire left into the gallery.
2. Water walks over her own water to the nook at the end and waits by **clock 1** (timed, 220 ticks); only Water can stand there, since the nook is floored with water under a one-tile roof.
3. Earth steps off the plate (the gale dies) and climbs onto **Air's** head in the gale's column. Water presses the clock; Air rises with Earth on its head and steers left into the gallery before the clock runs out.
4. **Gale 2 (strength 2.7).** Its rider's column (left) blows while Earth holds the second foot plate (in its own gust, on the gallery floor) or while clock 2 runs. Its carrier's column (right) has lava for a floor and blows **only** on the clock. Fire waits on that lava. Earth stands on the second foot plate, and **Air and Water** jump over him into the rider's column and ride up. Water steers right into the loft. Air steers left at the very top through a slot into the **mist nook**, where clock 2 is (only Air can stand on mist).
5. Earth steps off the plate onto **Fire's** head. Air presses clock 2, both columns blow, and at 2.7 Fire carries Earth up and into the loft. Air leaves the nook through the slot while the gale is still blowing.
6. **The down-gale (strength 2.0, on unless its plate is held).** It fills the shaft from the loft down to the exit vault. Fire, Water and Air walk into it and hover at its top. Earth walks in under them and falls straight through (2.0 never holds him), takes his gem at the far end of the vault and stands on the plate beside the shaft's foot, which stills the down-gale. The other three drop, everyone walks to their door, and Earth goes last.

The recorded solution takes about 33 seconds, with every gem. It is written as each player's steps as well, so it also plays as computer partners (`check` passes all six partner games, including a slow partner and characters handed back and forth).

## Why each player is needed

- **Earth** is the only one who can hold a foot plate (the gusts lift anyone else off it), and the only one who can fall through the down-gale to still it from below. Without him no gale blows for anyone except on a clock, and nobody is upstairs to work a clock.
- **Air** is the only one who can carry Earth up the 2.0 gale (measured: Fire with Earth on his head does not leave the floor at 2.0, while Air with Earth climbs about a tile every 10 ticks). It is also the only one who can stand in the mist nook at the top of gale 2, so it is the only one who can work clock 2.
- **Water** is the only one who can reach clock 1 (water floor under a one-tile roof). Without her nobody upstairs can make gale 1 blow while Earth is off its plate, and Earth can never go up.
- **Fire** is the only one who can stand under the carrier's column of gale 2 (lava), and at 2.7 a carrier with Earth rises. Air, the obvious carrier, is needed on the clock at that moment, so Fire is the only one who can carry Earth up the second gale.

## The insight

Whoever keeps the wind on can never ride it. Earth holds each gale for the others, so each hold **strands** him below: the moment he steps off the plate the gale dies, and he gets up only if someone stayed behind to carry him and someone went ahead to work the clock. Which partner does which depends on the gale: at the first, Air stays and Water goes ahead; at the second, the clock is in the mist, so Air has to go ahead, and the stronger wind turns Fire into the carrier. At the end the rule flips: the down-gale holds the light three up, so Earth, always last up, is the one who has to go first down.

## Likely failures and how players recover

- **Everyone light rides gale 1 together, Air included.** Earth is then stranded with nobody to carry him. Recovery: once Earth steps off the plate, the gale stops and Air drops back down the open shaft. It costs one ride.
- **A light player tries to hold a foot plate.** The gust lifts them a tile and holds them there, and the gale does not blow. The sign at the start says so.
- **Air stays below to carry Earth up gale 2 as it did at gale 1.** Nobody upstairs can stand in the mist, so the clock never runs. Recovery: Earth holds the plate, Air rides up; Fire drops back down the lava column when the gale stops (lava is his floor) and carries Earth. One extra ride.
- **A late steer or a slow press.** If a carrier with Earth has not got off the top of a gale when its clock runs out, they fall back down the column to where they started (there is no damage). The presser presses again, and since a press restarts a running clock it can also be kept alive.
- **Water misses the jump back across the top of gale 1** and falls down the shaft. Earth drops back down too (the gale is off), holds the plate and sends her up, then goes up again on Air with her clock. A minute lost, nothing broken.
- **Earth drops into the vault early.** He cannot: he only ever reaches the loft on Fire's head, after Air and Water. If someone light is still in the gallery when he reaches the loft, Air works clock 2 for them (a lone rider needs no carrier).

Nothing in the level can be used up, melted or wedged: no doors, no objects, no ice. Every state can be walked back.

## Shortcuts that were closed

- **A light player on a foot plate in Earth's place.** Scripted (`Fire holds the first foot plate instead of Earth`): Fire hovers in the gust, the plate never registers, and Water waits in the gale without rising. Without the gusts, a light player standing on the plate made the gale pulse on and off, and those pulses were enough to lift Air with Earth on its head (measured). That let Water stay below as a pulse and made Fire unnecessary. The gusts close it.
- **Fire carries Earth up gale 1 on Water's clock**, so that Air could go up first. Scripted: at 2.0 Fire carrying Earth does not rise.
- **Fire (or Water) works clock 2**, so that Air could carry again. Scripted (`Fire works the second clock`): the nook is mist, and Fire dies on landing. Water would die the same way.
- **Air carries Earth up gale 2 while someone light stands on the second plate.** The gust keeps them off the plate (as at gale 1), so only the clock, which only Air can work, would make it blow.
- **A human tower up the gale-2 shaft to the loft** with the gale off: the loft floor is seven tiles above the gallery, and four players stacked with Air jumping from the top reach about 6.6.
- **Riding down the down-gale without Earth.** At 2.0 a light player is held at its top (catalog/PHYSICS.md). The vault has no other way in.
- **Gates held open:** there are no doors in the level, so `check` has no ? notes.

## Motor

Two timed rides, each with about 1.5 s of slack or more: clock 1 runs 220 ticks and Air with Earth needs about 130 to rise and steer into the gallery; clock 2 runs 180 ticks and Fire with Earth needs about 80. A miss drops the pair back where they started and the press is simply repeated. The other precise moves are short jumps: Water across the two-tile top of gale 1 (with a two-tile ledge for a run-up), the riders into the one-tile rider's column of gale 2 over Earth's head, and Air through the slot into the mist nook at the top of gale 2.

## Kinship with the campaign

The nearest are the campaign's updraft levels. In *Updraft* Air rides a fan alone. In the levels where Air carries a partner up a stronger draught (`fan-passenger`), the pair simply ride. Here no switch can keep the wind on except the one player who can never ride it, so every gale strands its keeper, and the level is about how the others get him back up: who stays behind to carry him, who goes ahead to work the clock, and how that changes when the wind is stronger. Among this repo's 4-player levels, *Still Air* also lets only the heavy fall through a gale. Here that is only the coda, the reverse of the climb: the last one up has to be the first one down.

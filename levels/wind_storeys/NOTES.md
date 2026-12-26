# Wind Storeys (`wind_storeys`): Fire + Earth + Air, motor

**Introduces:** one shaft with three winds stacked in it (4.0 at the foot, 2.0 above, the 0.9 breeze at
the top). One ride sorts the party by weight onto three storeys, and nobody but Earth can come back down
while it blows. Earth comes down with a ground-pound dive, and the light players only in a calm, which is
Earth himself on the heavy plate at the foot.

## The intended solution

The map: the foot hall (start) and, east of the shaft's foot, a one-tile bay and the vault with Fire's and
Air's homes behind a door on Fire's clock. Earth's storey (L1, his home and his post, behind a gate the
kiln torch opens) is where the 4.0 ends. Fire's storey (L2, his gem) is where the 2.0 ends. The crawl at
the roof (L3) holds Air's turbine, the niche gate and, beyond it, the clock in a two-tile lava niche.

**Round 1: the kiln, and the first calm.**
1. Air rides up alone (taking her gem on Fire's storey on the way) and spins the turbine in the crawl. The
   kiln door at the west end of the foot hall latches open.
2. Fire walks into the kiln and lights the torch: the gate to Earth's post room on L1 opens for good.
3. Fire cannot reach the crawl on his own (the 2.0 leaves him on L2 and the breeze never lifts him). He gets
   there only standing on Air's head in the breeze, and in a one-wide shaft nobody passes anybody, so
   **Air has to be brought back down under him**. Air steps back into the shaft. Earth steps onto the calm
   plate, all three winds die, and Air drops to the foot and steps aside into the bay. Earth steps off.

**Round 2: the clock and the dive.**
4. Fire rides up first and stops at the top of the 2.0 (his gem on his storey). Air comes up from the bay
   under him and carries him through the breeze to the roof. He steps off into the crawl.
5. Earth rides the 4.0 to his storey and stands on the post. The niche gate opens.
6. Fire walks into the lava niche, presses the clock (400 ticks), and comes back out past the gate.
7. Earth leaves the post (the gate shuts behind Fire), steps into the gale and pounds. He dives to the foot
   and steps onto the calm plate. The winds die and Air and Fire drop down the dead shaft. They walk
   through the bay and the open vault door to their homes before the clock runs out.
8. Earth steps off the plate. The wind takes him back up to his storey and home (his gem over the post).

Solved in 28.2 s (par 60 s), 3/3 gems.

## Why each player is needed

- **Earth** is the only weight for the calm plate and the post (both heavy), and the only one who can come
  down while the winds blow. The two light players can only ever go up.
- **Air** is the only one the top breeze lifts, so she alone reaches the crawl and its turbine. She is also
  the only carrier who can take Fire through the breeze.
- **Fire** is the only one who can stand in the lava niche to press the vault clock, and the only one who
  lights the kiln torch.

## The insight

The two players who can only go up live at the bottom, and the one who can come down lives upstairs. Each
wind lifts somebody different. Fire can only be carried past his storey by the flier coming up *under* him,
so the flier who went up first must come back down. The calm that brings the light players home is Earth,
and he has to climb to his post only so that he can come down again at the right moment.

## Motor: the timed windows

There is one precision moment: Earth's dive inside the vault clock (400 ticks from Fire's press). Measured
by delaying Earth's dive in a probe (the script is `<scratchpad>/wind_storeys/window.mjs` in the build
session; recovery case 3 plays the late dive). The window opens when Fire is clear of the niche gate and
closes when there is no longer time for the dive, Air's fall, Fire's fall and the walk into the vault:
- Fire waiting beside the shaft (the natural spot): Earth may pound from about 65 to 230 ticks after the
  press, **165 ticks (2.75 s)**.
- Fire waiting right at the gate, the worst natural spot (two tiles further from the shaft): about 75 to
  210 ticks, **135 ticks (2.25 s)**.
- Earth can only wait in one place, on the post (the gate needs him there until Fire is out).
- After the dive, Earth has to step one tile left onto the calm plate before the 4.0 lifts him again. That
  is not a second timing: if he is lifted, he simply pounds again.

Nothing else is timed. The carry is not timed (Fire bobs at the top of the 2.0 for as long as needed),
and the kiln door latches.

## Likely failures and how players recover

All of these are retried in place, in the default mode, with nobody dying. `recovery.mjs` plays the first
four and wins each.
- **Air stays up after the turbine and Fire rides up under her.** He stops a storey short and the crawl is
  out of reach. Earth makes a calm and both drop to the foot. Fire stays in the column, Air steps into the
  bay, Earth steps off, and Fire goes up first.
- **Earth dives while Fire is still in the niche.** The gate shuts on Fire and the calm drops Air. Earth
  steps off and rides back to the post, which opens the gate. Air rides back to the roof, Fire presses the
  clock again and comes out, and Earth dives again.
- **Earth dives too late.** Air and Fire reach a shut vault door. Fire stays in the column and Air steps
  into the bay; when Earth steps off, the second round starts again.
- **One light player gets in and the other is late.** Earth keeps the calm, and the one inside presses the
  button in the vault to let the other in.
- **Earth walks onto the calm plate early.** Nothing blows and nobody can go up. He steps off.
- **Air steps out of the shaft before the calm.** She stays up. Earth keeps the calm, she steps back into
  the shaft and drops, and the inside button lets her in.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`). Each fails for the reason given:
- *Air stays up after the turbine and Fire rides up alone*: Fire cannot get into the crawl. Neither a jump
  from his storey's floor into the shaft nor the breeze takes him there.
- *Earth keeps his post and the others try to come down in the wind*: the winds hold them.
- *Earth waits on the calm plate instead of riding up to his post*: the niche gate never opens.
- *Air props the niche gate so Earth can wait below early*: a door comes to rest on Air at 28 px, too low
  for Fire (30 px) to get back out under it.

Also thought through:
- **Gates held open (the ? notes).** The post gate is held by the torch, which stays lit, so holding it
  skips nothing. Fire can prop the niche gate himself but then cannot reach the clock. Air propping it
  fails (shortcut 4), and Earth never reaches the crawl. Propping the vault door only lets the second
  light player in during the same calm: both still need the clock and the calm.
- **Riders.** In the 4.0 a rider is blown off Earth's head (measured), so nobody is carried up or down by
  him. Fire on Air's head in the breeze is the intended carry. Earth carried higher than L1 would find
  nothing he can use.
- **The "can jump over door vault_door" warning is a false positive.** Above the vault door the column is
  rock from row 9 to row 16. The open tiles higher up are Fire's storey and the crawl, other rooms
  reached only by the shaft. The vault and the bay are sealed under a roof at row 16.
- **Stone or crate as a calm.** There is none: Earth is the only heavy thing.

## Length

28.2 s, under the 30 s mark. The further phase I tried was a stone as a second calm: Earth's home in the
vault, and the stone pushed onto the calm plate as the last calm for good. It was not real puzzle. With the
plate beside the door, Earth's own calm already lets him walk in, so the stone is only a walk. With the
plate across the shaft from the door, an overshoot leaves the stone in the shaft's foot where nobody can
push it back, which is a soft-lock. The round trip that is in the level (Air up for the kiln, then down
again under Fire) is the extra phase that is real puzzle.

## Kinship with the campaign

The nearest campaign levels are **Updraft** (l62, three players: a gale that blows for a few seconds, and a
long way to the top) and **Flue** (l44: a gale strong enough for Fire and for Fire with a passenger). Here
the wind is not a lift to one place. Three strengths stacked in one shaft send each element to a different
storey, nobody but Earth can come down, and a heavy calm at the foot that only Earth can bring is the only
way home for the others. Of this repo's levels, *Gale Diver* (two players) has Earth dive down a gale to
still it. Here the gale is one of three stacked winds, the dive has to land inside a clock started behind
a gate Earth holds, and the round trip of the flier (up first, then down again to carry Fire) is the other
half of the puzzle. *Draught Dispatcher* switches one shaft between two strengths. Here all three winds
blow at once, one above the other.

The novelty check passes as **invented** (`winds-stacked-by-weight`, `the-diver-is-the-calm`). Its two
core-tag warnings (*Dead Even*, *Caryatid*) come only from the shared words "only", "comes" and "down".
Neither level has stacked winds or a dive.

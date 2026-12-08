# Parole

**Introduces:** the key to the bridge-maker's cell lies on her bridge, so every release starts the
thaw under the one who turns it, and which bank they run for decides who is stranded next.

Water + Air. A flooded tunnel one tile high, sixteen tiles long, is the only way between the west
hall (both exits, behind a gate) and the east side. Under the tunnel is a cell with the level's only
freeze pad. Water gets into the cell by dropping through the ledge in the west hall onto a one-tile
**trapdoor** (a pulley platform whose counterweight hangs from a snatch block, so it pulls 3/4:
Water's 1 sinks it, Air's 1/2 does not), which lowers her two tiles to a water-floored crawl; off
the crawl's end is a drop into the cell she cannot climb back. The cell's only door (east, into
the yard) opens while somebody presses the **key**, a plate in the middle of the tunnel. The gate
home opens, and latches, only while the **turbine** in the east hall spins and the **yard plate**
beside the cell door is held, at once.

## The intended solution

1. Water drops into the crawl, walks into the cell and stands on the pad: the tunnel freezes (it
   thaws 7 s after she steps off). On the way she can jump for her gem in the cell.
2. Air walks out onto the ice and stops on the key in the middle. The cell door opens.
3. **Release one, run east.** Water steps off the pad (the thaw starts) and walks out into the yard;
   Air walks on EAST, off the ice, before it goes. Air takes her gem on the shelf in the east hall.
4. Water stands on the yard plate, Air jumps into the turbine: the gate home opens for good.
5. Now Air is stranded in the east hall with the tunnel thawed. Water climbs the ledges, swims home
   through her own water, drops into the crawl again and stands on the pad: the tunnel freezes.
6. **Release two, run west.** Air walks onto the key, Water steps off the pad and out into the yard,
   Air walks west off the ice and home. Water climbs up, swims home and steps into her door.

Recorded solution: 2055 ticks (34.3 s), par 4200.

## Why each player is needed

- **Water** is the only one who can freeze the tunnel (the pad) and the only one who can be in the
  cell at all: the crawl is floored with water, death to Air. She is also the only one who can be
  on the yard plate when the turbine spins, because Air has to be at the turbine.
- **Air** is the only one who can spin the turbine, and the only one who can hold the key: Water is
  in the cell, under it, whenever the key has any use.

`check` proves both: neither can finish while the other idles in their door.

## The insight

The key that lets Water out is on the ice, and Water can only leave by stepping off the pad, so the
ice starts to thaw under the one letting her out. The release is not a favour, it is a choice of
bank: whoever holds the key has seven seconds to be off the ice, and the side they pick is where
they are stranded until Water goes back down. The way home needs both of them EAST at once (turbine
and yard plate), so the first release has to be run away from home, and then Water has to go back
down a second time to bring Air back.

## Likely failures and how players recover

- **Water swims east at once** (it is her own water) and waits on the yard plate. Air cannot follow:
  nobody is freezing the tunnel. Water swims back and goes down the crawl. Costs one swim.
- **Air runs home after the first release**, west, the way she came. The ice thaws behind her; Air
  is at home, Water is in the yard, and the gate still needs both of them east. Water swims home,
  goes down the crawl again, Air walks back out to the key, and the release is run east this time.
  Costs one trip down.
- **Water steps off the pad before Air is on the key**: the ice starts to go with Air on it or still
  on the bank. Air walks off (the tunnel is crossed in about 2.5 s, the ice lasts 7 s), Water steps
  back on. Costs a few seconds.
- **Air follows Water down through the ledge.** The trapdoor does not sink under Air alone (she
  stands one tile down, under the ledge, and jumps back up through it). If she lands with Water, or
  on Water's head, they sink together, but the moment Water walks off into the crawl the trapdoor
  is too heavy for Air and carries her back up to just under the ledge: she never reaches the water
  and jumps out. Costs a second or two. (Measured with Air following 0 to 90 ticks behind Water:
  every time Air ends up standing on the risen trapdoor, alive.) Walking on the ledge is always
  safe for both, so Water's walk home over it never sends her back down.

Nothing can be lost: the gate latches, the pad can be stood on again any time Water goes back down
the crawl, and the crawl is always reachable from the west hall through Water's own water.
`levels/parole/recovery.mjs` plays three of these mistakes (swimming east first, Air following Water down, running home after the first release) and then wins (tick 3454).

## Shortcuts that were closed

- **Air rides Water's head through the tunnel** while it is water: the tunnel is one tile high, so
  there is no room for a rider (the same in the crawl: riding down on Water's head, Air is scraped off onto the trapdoor, which carries her back up).
- **Water goes east first and nobody needs the ice**: Air never gets across. Shortcut script
  "Water swims east first and holds the plate by the cell" fails (Air waits for ice nobody makes).
- **One release instead of two**: after the first release Air spins the turbine and tries to race
  home on the ice that is left. The thaw is 420 ticks; Water walking out and Air walking off take
  about 180 of them (Air is off the ice some 240 ticks early), but the turbine and back brings Air to the tunnel mouth about 45 ticks after the thaw, with the whole tunnel still to cross. Shortcut script "Air races home on the ice
  left over from the first release" fails (Air drowns at the tunnel's east mouth).
- **The cell door held open with a head** (`check` lists it as a ? note). It skips nothing. The door
  opens only while the key is held, and only Air can hold the key while Water is inside, so the
  only body that can be under the door at that moment is Water's own, on her way out. Water held
  under it keeps the cell open behind her, but she is then not on the pad and the door leads only
  into the cell, which nobody else has any use for. Air under it (from the yard) would need someone
  else on the key, and the only someone else is Water swimming on a thawed tunnel; This is the one hold
  that would skip something (Water walking back into the cell from the yard instead of swimming home
  and going down the crawl), so it has a shortcut script, "Air props the cell door so Water can walk
  back in from the yard": Water swims onto the key in the thawed tunnel, Air stands in the doorway,
  the door comes down on Air's head at 28 px, and Water (30 px) cannot get under it (the script
  fails with Water stopped in front of the doorway).
- **The key is not on rock**: it hangs over the tunnel's water. Nothing can press it from below:
  the water tile is solid underneath, and the cell is under that. From above it is pressed only by
  someone standing on the ice, or by Water swimming in the thawed tunnel (who gains nothing by it).
- **Air on the yard plate**: possible, but then nobody spins the turbine.
- **Gliding past the tunnel**: there is no other way between the halves; the tunnel's roof is one
  tile high, so Air cannot jump, let alone glide.

## Kinship with the campaign

Nearest in the campaign is **Torchlight** (`l06_torchlight`), where ice from a freeze pad bridges a
pool for the others. There the pad-holder simply stands and the bridge is a resource; here the pad
is in a cell under the bridge and the cell's key is on the bridge, so the crossing and the release
fight over the same seven seconds and the release has a direction. In this repository the base idea
(the bridge-maker stranded under the lake she freezes) comes from other player counts; no 2-player
level had it, and none had the key on the bridge itself.

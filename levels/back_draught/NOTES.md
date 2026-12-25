# Back Draught

**Introduces:** the wind you start bars your own way down. The flue to the loft blows on Earth's
weight in the hall or on a clock in the loft, and only Air can carry anyone up it. To fetch Earth,
the keeper who can never ride his own wind, Air has to start the clock upstairs. That wind then
blows her straight back up whenever she tries to come down the flue to him. So she dives down
the other way, through a hatch Water holds open, and has to bring Earth up before her own clock
runs out. (New idea key: `the-wind-you-wind-bars-your-way-down`.)

Water + Earth + Air. Motor challenge on: one timed run (the dive and the ride), retried in place
after a miss. No liquid anywhere, so nobody can die in this level. Solution 24.8 s, par 50 s.

## The map

- **The hall** (floor row 19), the start. **Earth's heavy plate** is at x=10. The sign says
  *The flue blows while Earth stands on the plate.* Earth's gem is in the far west corner,
  one jump up.
- **The flue** (x=24): a one-wide **1.54 thermal** from the hall floor up through the loft. It
  blows while the plate is held **or** while the clock runs. In it Air rises, alone or with one
  rider. Water, alone, only sinks through it slowly. Earth falls. A **firewall** (24,7) plugs it a
  tile below its mouth, and the mouth itself is a **grating** in the loft floor: you stand on it,
  and press Down to drop through.
- **The loft** (floor row 6), sealed from the hall except by the flue and the drop shaft. From
  west to east it holds:
  - the **latch plate** (x=2), which opens the **hatch** (x=5), a trapdoor over a one-wide drop
    shaft straight down to the west end of the hall;
  - the **clock**, a timed button (750 ticks, 12.5 s) on a **shelf** three tiles up at x=10–11.
    Air's jump reaches it. Water's doesn't (2.7 tiles);
  - Water's gem over the floor (x=14), Air's gem up a nook in the roof (x=20), the flue's mouth,
    and the three exits (Earth's at x=26, nearest the flue, then Water's, then Air's).

## The intended solution

1. Earth fetches his gem and stands on the heavy plate: **the flue blows**.
2. Air waits beside the foot of the flue, out of the wind. Water climbs onto her head, and Air
   steps into the wind. The pair rises until **Water's head meets the firewall and puts it out**.
   They rise on through the grating into the loft. Water steps off west, Air east.
3. **Earth is stranded.** The wind needs him on the plate and he needs the wind, and Air can lift
   him only if somebody else keeps it blowing.
4. Air takes her gem from the nook and jumps onto the shelf to **press the clock**. Now the flue
   blows on its own, and Earth can leave the plate. He walks to the foot of the flue.
5. Air can't fetch him down the flue: the wind she just started throws her back up it. **Water
   stands on the latch, the hatch opens**, and Air dives down the drop shaft into the hall.
6. Air runs east to the foot of the flue. Earth climbs onto her head, and she steps into the wind
   and carries him up into the loft **before the clock runs out**.
7. Water takes her gem and jumps the flue's mouth. Everyone is home: Earth at x=26, Water at x=29,
   Air at x=32.

## Why each player is needed

- **Earth** is the only weight the heavy plate reads, so he is the only key to the wind from
  below, and the first ride can't happen without him (a stack on the plate is not heavy: the rider
  doesn't count; scripted). He is also the one who can never ride his own wind.
- **Water** is the only one who can put out the firewall. She can only do it from Air's head,
  because nothing else lifts her up the flue. Upstairs she holds the hatch, because Air has to go
  through it.
- **Air** is the only one the thermal lifts with a rider. She carries both of the others, and
  she is the only one who reaches the clock on its shelf.

Swap any two and the level breaks: Water can't hold the plate or reach the clock, Earth can't
douse the flames, and nobody but Air rises in a 1.54 wind.

## The insight

The flue has two keys, and each one strands somebody. Earth's plate strands Earth. The clock
upstairs is there to relieve him. But the clock's wind also blows the one who started it away from
him: Air can't come down a blowing flue. So the way to fetch Earth is to **keep the wind on and go
down a different way**, through a hatch that a third player has to hold. The obvious idea, "let
the wind die so Air can come down the flue for Earth", works for coming down and leaves nothing to
carry them back up (recovery case 4).

**Interlock:** the first ride strands its own keeper. Pressing the clock is what frees Earth, and
it is also what shuts Air's road to him. The hatch, the only other road, needs a partner left
upstairs to hold it.

**Wrong plans, each recoverable:**
1. *Air goes up first, alone, to scout.* The plug stops her under the loft until Earth lets the
   wind die and she drops back down.
2. *Earth steps off to ride once Water is up.* The wind dies, and nothing lifts them. Earth goes
   back to the plate and Air rides up alone to press the clock.
3. *Air presses the clock and walks into the flue to come down.* She is blown back up.
4. *Air dives on Earth's wind without pressing the clock.* When Earth steps off to climb aboard,
   the wind dies with him (scripted).

## Motor challenge

There is **one** precision moment, the run: press the clock, drop off the shelf, run to the
hatch, dive, run the length of the hall, take Earth aboard and ride 13 tiles up. The clock gives
12.5 s and the run takes about 7.3 s. Measured by delaying Air at the hatch
(`make({ lateBy })` in solution.mjs):

- with Earth already waiting at the foot of the flue, Air can lose **310 ticks (5.2 s)** and
  still make it;
- from the worst natural place for Earth, still on his plate until Air reaches the foot of the
  flue (`earthWaits`), there are still **125 ticks (2.1 s)** to spare.

Nobody's moves have to be synchronised more tightly than that. Earth's climb onto Air happens
while she stands still, out of the wind. The jump onto the shelf has most of a tile of margin (the
roof is open above it), and a missed jump costs nothing: the clock isn't running yet.

**A miss is retried in place, in the default mode:** if the clock runs out under them, Air and
Earth sink back to the foot of the flue onto plain floor. Earth takes his plate, Air rides up
alone and presses the clock again, and Water opens the hatch again (recovery case 6). The clock
can be pressed any number of times.

## Length

24.8 s, under the 30 s aim; every phase is puzzle (the first ride, the stranding, the run). Two
further phases were tried on paper and dropped:

- **A second load for the timed run** (a crate that also had to reach a scale in the loft). It
  only meant doing the same run twice with a different passenger, so it was padding.
- **A second cap higher up the flue**, opened by a different rider. That would be a second element
  barrier, and the same move again.

The design started as a 4-phase Fire version with a turbine (Fire's head melting an ice plug).
It was too close to *Borrowed Wind* (below), and the turbine plus the plug counted as two element
barriers, so the clock became a button on a shelf only Air reaches.

## Likely failures and how players recover

`node levels/back_draught/recovery.mjs` plays each of these and wins with nobody dead (8 cases):

1. Air tries the flue alone first: the plug holds her under the loft. Earth steps off, and she
   drops back down.
2. Earth leaves his plate too early, and Water goes back down the still flue to help: Air comes
   down after her and they ride up again on Earth's plate.
3. Air drops through the hatch before pressing the clock: Earth still holds the wind, so she
   rides back up alone.
4. Earth leaves his plate first and Air comes down the still flue for him: there is no wind to go
   up on. Earth takes the plate again, Air rides up alone, and they do it properly.
5. Air presses the clock and tries the flue: blown back up, she takes the hatch.
6. Air dawdles 7 s at the hatch: the wind dies on the ride, and they retry as above.
7. Air drops back down the still flue alone once everyone is up: nothing in the hall blows for
   her. So Earth comes back down the still flue, holds the plate, and the clock-hatch-ride is done
   again.
8. The plain solution.

Every state is recoverable. The plug only ever goes out. The plate, the clock and the hatch work
every time. Anyone in the hall can stand Earth on the plate to give Air her wind. Air or Earth can
always come down the still flue (Down through the grating). And Earth coming back down is what
rescues an Air stranded below on her own.

## Shortcuts that were closed

Scripted in `shortcuts` (check reports each failing for the reason given):

- **Air carries Earth first, Water on the heavy plate:** the plate is heavy, so there is no wind.
- **Earth holds the wind, Air goes up without Water:** the firewall stops her under the loft.
- **Air presses the clock and comes down the flue for Earth:** she can't descend against the wind.
- **Air stands on the heavy plate wearing Earth:** a rider is not on the plate, so there is no
  wind.
- **Air dives on Earth's own wind, without the clock:** the wind dies when Earth steps off.
- **Water jumps for the clock herself:** the shelf is three tiles up; she misses it.

Reasoned:

- **Boosts and towers into the loft:** the loft is sealed rock except the flue (plugged until the
  first ride) and the drop shaft (closed by the hatch, which only opens from upstairs). After the
  first ride only Earth is below, and nobody builds a tower alone.
- **A rider beside the cargo:** the flue is one tile wide, and Air lifts one rider. Two stacked
  riders don't rise.
- **The hatch held with a head:** it is a trapdoor in the loft floor with an 8-tile shaft under
  it. Nobody can stand under it, and `check` lists no holdable gate.
- **Water re-pressing the clock to stretch the window:** she can only reach the shelf from Air's
  head, and Air is in the hall during the run.

## Kinship with the campaign

The nearest campaign level is **Updraft** (`l62_updraft`), a gale that blows for a few seconds
with a long way to the top. There the clock is beaten by riding the right wind. Here the clock is
what stops the rider coming back for her passenger, and the race is the detour. **Hoist**
(`l72_hoist`) also lifts Earth in a wind, but its weight is a boulder, not a stranded player.

In this repo's 3-player levels, the nearest is **Borrowed Wind** (`borrowed_wind`), where a wind
also runs on Earth's plate or a far clock. There Air flies back on the borrowed wind to fetch
Earth. Here the borrowed wind is exactly what stops her coming back, so the level is about the
second road down and the partner who holds it open, plus the first ride, where only the ordered
pair (Water on Air) opens the flue (`crown-melts-the-cap`, new at this player count). Novelty
check: PASS (invented).

## Hints (in level.json)

1. Only Water can put out the flames at the top of the flue, and only from Air's head.
2. The flue blows while Earth stands on the plate, or for a while after the button on the high
   shelf is pressed.
3. Once the button is pressed, Air cannot come down the flue: Water opens the other way down.

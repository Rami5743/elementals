# Curtain Call — notes

**Introduces:** a span whose wind is a passport that is on for one player and off for the other.
A rock curtain hangs into each sludge span from its roof to the level of the near bank, under a
1.54 thermal. Wind on, Fire floats under the curtain and Air is blown up behind it; wind off, Air
glides under and Fire falls. Fire + Air, motor on.

## The map

Four banks step down three rows at a time from left to right: **L** (start, floor row 7), **M1**
(row 10), **M2** (row 13) and **R** (row 16, Fire's door). Between them are three six-tile sludge
spans, **A**, **B** and **C**, each under its own thermal with a rock curtain two tiles out from
the near lip. Above everything runs a corridor (rows 1–2) with Air's gem and Air's door; a
two-tile **chimney** (0.9, so it lifts only Air) climbs from R to the corridor, and a one-tile
**hole** at x=2 drops from the corridor into L.

- `callA` (R, x=34): wind A for 480 ticks **and** half of the chimney.
- `torch` (M1, x=12): the other half of the chimney (`required: 2`). Only Fire lights it.
- `callB` (corridor, x=5): wind B for 300 ticks.
- `callC` (L, x=4): wind C for 300 ticks.

Every wind is called from a bank Fire is never on when he needs it: A from ahead of him, B from
above him, C from behind him.

## The intended solution

1. All winds are off. **Air glides** L → M1 → M2 → R, under all three curtains.
2. Air presses `callA` and waits at the foot of the chimney. **Fire floats across A** in the
   thermal (he slides down the curtain's face, then drifts under it) and **lights the torch** on
   M1. The chimney starts — it runs only while wind A still blows — and Air rides it up.
3. Air walks the corridor (gem at x=20) to `callB` and presses it. **Fire floats across B**,
   through his gem under curtain B, to M2.
4. Air drops down the hole into L and, once Fire is on M2, presses `callC`. **Fire floats across
   C** to R and his door.
5. Air waits for each span to fall calm and **glides down all three again** to R.
6. Air's door is up in the corridor: it presses `callA` **once more**, not for a span this time but
   for the chimney (the torch still burns), rides up, and walks to its door at x=30.

Measured: 33.9 s; par 70 s.

## Why each player is needed

- **Fire** is the only one who can light the torch, and without it the chimney never runs: Air
  can never get back from R to call B and C, and never reaches its own door. (`check`: the level
  cannot be finished while Fire idles in his door.)
- **Air** is the only one who can cross a calm span and the only one who can reach any of the
  three buttons at the moment it is needed: Fire never gets back up a step, cannot ride the
  chimney, and is a tile short of the hole.

## The insight

The thermal that carries Fire is exactly the thing that stops Air, so the two can never cross a
span together, and Air — the one who can be everywhere — has to go ahead, call, go back, call, go
back, call. The order is in the wiring, not on the map: wind B's button sits in the corridor that
only opens up after Fire lights the torch, so the route reads "go to the end first", which looks
backwards for a level that starts with two empty spans at your feet.

**Interlock.** Calling a wind takes that span away from Air until it dies, and wind A's call is
both Fire's crossing and Air's only way home: Air has to call it from the far end and then stand
at the chimney foot waiting for Fire, whose torch is what starts the ride — if Air goes back across
A instead, it is blown up behind the curtain. At the end Air spends wind A a second time on itself.

**Counter-intuitive step.** Air presses wind A's button at the very end, when nobody needs span A:
the button is the chimney's, not the span's.

**Core tag.** `novelty.mjs` flags the tag as close to Burning Bridges ("the-floor-under-fire-is-
waters-door") on the words *fire* and *under* only: that level is a firewall that is Fire's floor
and Water's door. Here nothing is burnt or put out; the sorting is done by the wind and a curtain.

## The motor element

Each span's wind is a timer, and Fire has to set off from the lip while it still has a full
crossing left (about 170 ticks out of 300: some 130 ticks, over two seconds, to go). If the wind
dies under him he drops into the sludge. The chimney is the second, gentler moment: Air must be on
it while wind A still blows (about 175 ticks spare).

## Likely failures and how players recover

- **Fire jumps into a calm span** — he dies and respawns at the checkpoint on the bank he left
  (M1 and M2 have one each). Nothing is lost.
- **Air glides into a blowing span** — it is pinned against the roof behind the curtain until the
  wind dies, then glides on or back. Costs a few seconds.
- **Fire hops into the thermal** to go faster: the hop spends his height, he comes out under the
  curtain already sinking and hits the far bank's wall. Walk off the lip instead.
- **Air goes back across span A** instead of waiting for the chimney: blown up behind the curtain.
  When the wind dies it lands; press `callA` again from R, it is free.
- **Fire wastes wind C** by pressing it at the start: it is long gone by the time he needs it. Air
  presses it again.
- **Air misses the chimney** (wind A died first): press `callA` again — the torch latches, so the
  chimney runs again with it.

No mistake can make the level unwinnable: every button can be pressed again by Air, the torch
latches, and the chimney and hole are always there.

## Shortcuts that were closed

- **Fire rides Air's head across a calm span.** The pair is 58 px tall and the slot under each
  curtain is the near bank's floor line: the curtain scrapes Fire off into the sludge. Scripted.
- **Fire calls a wind himself.** Wind B's button is in the corridor, which Fire never reaches. Wind
  C's is at the start, where Fire stands, but it would have to last through A, the torch, Air's
  chimney ride, B, M2 and C. Scripted: Fire presses it as wind A starts and dies in span C.
- **Air jumps up the hole to its door** at the end, instead of gliding down and riding the chimney
  again: its head gets into the corridor but its feet stay nine pixels below the floor. Scripted.
- **Air crosses a blowing span.** The thermal fills the span from the lip, so Air starts rising the
  tick it leaves the bank and meets the curtain above its bottom edge. Measured in a probe: pinned at
  the roof behind the curtain for as long as the wind blows.
- **Fire up the chimney.** 0.9 lifts only Air, and a stack on Air does not climb it either way:
  Fire has no reason to go back up.

## Kinship with the campaign

The nearest campaign level is **Bellows** (Fire + Air, `l15_bellows`): Fire lights the way for
Air and Air holds the door for Fire, back and forth. Curtain Call shares the pairing and the
back-and-forth, but its door is the wind itself, open for Fire exactly when it is shut for Air, so
the two can never use a span at the same moment, and the puzzle is where the three calls are made
from rather than who opens which door. The nearest at this count, **Selective Draught**, uses overlapping
draughts released in order; it has no curtain and nobody is barred by the wind being on.

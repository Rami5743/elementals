# Doorsteps

**Introduces:** a doorway that belongs to whoever owns its doorstep. Every home is behind an airlock
(two doors back to back on one timed key, never open together), and the floor of each outer doorway
is a one-tile strip of somebody else's liquid. The outer door comes down on whoever stands in the
doorway and waits on their head while the inner door opens, but only the liquid's owner can stand
there, so you get home only riding on that partner's head. The carrying runs in a circle, and the
circle has to be cut once, from inside a home.

Fire + Water + Air. Motor challenge off: every key is a timed button that stays on for five seconds
and can be pressed again, there is no jump wider than one tile, and nothing has to be timed. The only
things that can kill are the three one-tile doorsteps, each visibly someone's liquid.

## The intended solution

The west room has the spawns, the west key (a timed button, 300 ticks) and two airlocks: Air's home
on the west wall behind a **lava** doorstep, Water's home on the east wall behind a **mist** doorstep.
Fire's home is in the east room behind a **water** doorstep, with the east key. The rooms meet only
through a one-tile crawl under the map, reached by the stairwells under the two lids in the room
floors, so nobody can carry anybody from one room to the other. Water's home holds a freeze pad that
freezes Fire's water doorstep (it stays frozen 30 s after she steps off). Each home has a hatch in
its floor down a shaft into the crawl: a way out, never a way in.

The airlock rule: press the key and the outer door opens and the inner shuts; when the key runs out
the outer shuts and the inner opens. A player who is standing in the outer doorway when the key runs
out has the door come down on their head, and walks on through the inner door. Whoever stands on
their head goes through too.

1. **Water on Air, over the mist.** Water climbs onto Air's head; Air presses the west key and walks
   into her mist doorstep. The key runs out, the door comes down on Water's head, the inner door
   opens, and Water walks off Air's head into her home. Air walks back out into the room.
2. **Water steps on her freeze pad**: Fire's water doorstep, in the east room, turns to ice.
3. **Air on Fire, over the lava.** Air climbs onto Fire's head; Fire presses the west key and walks
   into his lava doorstep; when it runs out Air walks off west into her home. Fire walks back out.
4. **Fire alone, over the ice.** Fire drops through the lid into the crawl, goes east, climbs into
   the east room, presses the east key and stands on his frozen doorstep. The key runs out, the door
   comes down on his head, and he walks home.
5. Water leaves the pad (the ice lasts long after) and everyone steps into their door.

Solution 28.5 s; par 60 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Fire** is the only one who can stand in Air's lava doorstep, so he is Air's only way home. He is
  also the one whose doorstep can be frozen, which makes him the one who can go last.
- **Water** is the only one who can stand in Fire's water doorstep (so, before the ice, his only way
  home), and the only one who can freeze it, from a pad that is inside her own home.
- **Air** is the only one who can stand in Water's mist doorstep, so she is Water's only way home.

Nobody can get through their own airlock: each doorstep is a partner's liquid. `check` confirms the
level cannot be finished while any one player waits.

## The insight

Each home needs a particular carrier, and the carrying runs in a circle: Fire on Water, Water on Air,
Air on Fire. Whoever goes home last has nobody left to carry them. So the circle has to be cut, and
the only cut is Water's pad, which only works once she is home: it turns Fire's doorstep to ice that
anybody can stand on, so Fire becomes the one player who needs no carrier. That fixes the order
completely: Water first (she has to be home to cut the circle), Fire last (he is the one the cut
frees), and Air in between (she needs Fire, so Fire cannot go before her).

## Likely failures and how players recover

The obvious plan is wrong: Fire's door has water in front of it, so Water carries Fire home first.
Then Air carries Water home and is left with nobody who can stand in lava. Every mistake of this kind
costs a trip, never the level, because every home has a hatch out: Fire drops through his hatch,
crawls back west, carries Air, and goes home again over the ice. `recovery.mjs` plays four mistakes
and wins each with nobody dead:

1. Fire home first on Water's head; Air stranded; Fire comes out through his hatch and fixes it.
2. Once Water has frozen his step, Fire goes home over the ice before carrying Air; same recovery.
3. Fire carries Air home first; nobody is left to carry Water; Air drops out of her home, carries
   Water, and rides Fire home a second time.
4. Water gets off Air's head too early (back into the room) and the key runs out with Air alone in
   the doorstep; Air steps out, Water climbs on again, Air presses again.

A pair that reaches the doorstep after the key has run out simply waits and presses again. A rider
who steps off early can only land back in the room: the inner door is shut until the key runs out.

## Shortcuts that were closed

- **Following the doorstop through.** `check` lists every outer door as a gate that can be held on a
  head (`?` notes). Only the doorstep's owner can stand under an outer door, and anybody following
  them would have to step into that liquid. Shortcut *Fire follows Water through her water doorstep*
  fails: the door comes down behind her.
- **Hopping the strip as the doors change over.** Doors move 4 px a tick, so for a moment both are
  part-open. The airlock doors are two tiles tall (the tallest stack, a rider on a carrier, is 58 px
  and fits); with three-tile doors there was a moment's headroom over the strip. A brute-force probe
  tried every non-owner at every airlock from four starting spots with six jump lengths at every
  other tick from 40 before to 20 after the key ran out: none got through. Shortcut *Air hops through
  the lava airlock as its key runs out* keeps that proof in `check`.
- **The hatches as ways in.** Each shaft is six tiles above the crawl floor (Air jumps 3.75), and in a
  one-tile crawl nobody can stand on anybody. Shortcut *Air jumps up her own hatch from the crawl*.
- **Inner doors held open** (also `?` notes): whoever stands under an inner door is already past the
  outer one, and the outer doorstep is still a liquid only one element can stand in, so holding an
  inner door lets nobody in.
- **A three-high stack** through one airlock would need 88 px; the doorway is 64.
- **Carrying between the rooms** is impossible (the crawl is one tile high), so every carry happens
  in the room of its airlock.
- **Entering another player's home** is possible for a carrier (they can walk through behind their
  rider) and gains nothing: each home has one exit, its owner's, and a hatch out.

## Length

The solution runs 28.5 s, under 30. The further phases tried, on paper and with the map in front of
me, and dropped: a fourth airlock on Fire's way east (a
lava doorstep he could take alone) only added a press and a wait, with no decision in it; and joining
the two rooms over the top, so pairs could carry each other across, opened the wrong orders without
making the right one any harder to find. Neither was real puzzle, so the level stays at its three
carries and the cut. About seven seconds of the 28.5 are Fire's walk through the crawl, which is
also the return route every recovery uses.

## Kinship with the campaign

Nearest is **Undercurrent** (l25), where Fire and Water carry each other through their pools. There
the liquid is the distance: the pools are too wide to jump, and the carrier is a ferry. Here each
strip is one tile, which anybody could hop if it were only a gap; what makes the carry necessary is
the airlock: the door comes down on the stack and the inner door opens only afterwards, so the
carry is through time, not distance, and the carrier is the doorstop. **Kiln** (l18) has an airlock,
but opened by switches; **Two High** (l63) and **Portcullis** (l56) are about holding gates on heads.
None has a circle of carriers, or a cut made from inside a home.

# Back Room

**Introduces:** an airlock inside somebody else's home. Every door stands behind an airlock whose
doorstep is a partner's liquid, so you go home on that partner's head. Air's airlock is inside
Earth's home, behind Earth's own lava airlock, so her carrier and Air herself both have to be
carried into a home that is not hers first, one press each.

Four players (Fire, Water, Earth, Air), motor challenge **off**. Solution 28.4 s, par 60 s.

## The map

- **The west room** (x 13–22) has all four spawns and the **west key** (a timed button, 300 ticks)
  at x=16. It drives two airlocks at once: **Earth's home** on the west wall behind a **lava**
  doorstep (x=12), and **Water's home** on the east wall behind a **mist** doorstep (x=23).
- **Earth's home** (x 6–10) holds Earth's exit, **key A** (timed, 300 ticks) and **Air's airlock**,
  a **mud** doorstep (x=5). Behind it is **Air's home** (x 1–3). Nothing else leads there.
- **The east room** (x 29–33), reached only through a one-tile crawl under the map (stairwells under
  the lids at x 19–21 and 29–31), has the **east key** and **Fire's home** behind a **water** doorstep.
- **Water's home** holds a **freeze pad** that turns Fire's water doorstep to ice for 30 s after she
  steps off it.
- Every home, Air's too, has a **hatch** in its floor down a straight shaft into the crawl: a way out,
  never a way in.

The airlock rule (Doorsteps' rule, and the sign's): pressing a key opens the outer door and shuts the
inner one; when the key runs out the outer door comes down and the inner one opens. Whoever stands in
the outer doorway (on the liquid strip) has the door come down on their head (on the head of whoever
rides them), and walks on through. Only the liquid's owner can stand on the strip.

## The intended solution

1. **One press, two carries.** Water climbs onto Air, Earth climbs onto Fire. Fire presses the west
   key; Air walks into the mist doorstep, Fire into the lava one. When the key runs out, Water walks
   off Air's head into her home and Earth off Fire's head into his. Air and Fire step back out.
2. **Water stands on her freeze pad.** Fire's water doorstep, in the east room, turns to ice.
3. **The key step: Fire carries Air into Earth's home.** Air climbs onto Fire, Fire presses again and
   walks into the lava; Air walks off into Earth's home, where her own airlock is.
4. **Earth carries Air over the mud.** Air climbs onto Earth, Earth presses key A and walks into the
   mud; when it runs out Air walks into her home. Earth steps back to his own door.
5. **Fire goes round.** Down the west stairwell, east along the crawl, up into the east room, presses
   the east key and stands on his iced doorstep; the door comes down on him and he walks home.
6. Everyone is at their door; Water steps off the pad onto hers.

Each player takes a gem on a short detour: Air's high in the west room (only her jump reaches it),
Earth's over key A, Water's over her pad, Fire's in the east room's corner.

## Why each player is needed

- **Fire** is the only one who can stand on lava, so he is the only way into Earth's home: for
  **Earth**, and for **Air**, whose door is in there. He carries twice.
- **Water** is the only one who can stand on water (Fire's doorstep), and her freeze pad, which works
  only from inside her home, is what lets Fire go home without her.
- **Earth** is the only one who can stand on mud, so he is Air's only way home, and he can only do
  that from inside his own home.
- **Air** is the only one who can stand on mist, so she is Water's only way home.

Nobody's doorstep is their own liquid, so nobody gets home alone (except Fire, once Water has iced
his). `check` confirms the level cannot be finished while any one player waits at their door.

## The insight

The carrying runs in a circle: Fire needs Water, Water needs Air, Air needs Earth, Earth needs Fire.
Whoever goes last has nobody left, so the circle has to be cut, and the only cut is Water's pad, used
from inside her home. That puts Water first and Fire last. The second thing to see is where Air's
door is. It isn't in the room she starts in. It is in Earth's back room, so before Earth can carry
her she has to be carried into somebody else's home, by Fire, on a press of her own. And because she
is also Water's carrier, she has to stay out until Water is in. So the order is fixed and not written
on the map: Water (with Earth on the same press), then Air *into Earth's home*, then Air home, then
Fire.

## Likely failures and how players recover

Every mistake costs a trip, never the level: every home has a hatch out, the keys can be pressed
again, and there are no objects to lose. `recovery.mjs` plays three mistakes and wins each one with
nobody dead:

1. **Fire home first, on Water's head** (the plan the map suggests: water lies in front of his door).
   Now nobody can carry Earth or Air into Earth's home. Fire drops out through his hatch, Water walks
   back west, and the intended order follows. (54.8 s)
2. **Fire carries Earth in and goes home over the ice before carrying Air.** Air is left in the west
   room with her door in a home nobody can open for her. Fire drops out and carries her in. (45.6 s)
3. **Air rides Fire into Earth's home on the first press**, so nobody carries Water over the mist. Air
   drops out through Earth's hatch, carries Water, and is carried in again. (43.4 s)

A pair that reaches a doorstep after the key has run out waits and presses again. A rider who steps
off too early lands back on the near side: the inner door is shut until the key runs out.

## Shortcuts that were closed

- **Following a doorstop through** (`check`'s `?` notes on o_e, o_w, o_f and o_a). Only the strip's
  owner can stand under an outer door, and anybody following would have to step onto that liquid.
  Shortcut *Earth walks into his home behind Fire instead of riding him*: Earth dies on the lava.
- **Inner doors held open** (`?` notes on i_e, i_w, i_f, i_a): whoever stands under an inner door is
  already past the strip, and the strip still lets nobody else in.
- **Hopping a strip as the doors change over.** The airlock doors are two tiles tall with rock above
  (the tallest stack, a rider on a carrier, is 58 px and fits; a three-tile door would leave a
  moment's headroom). Shortcut *Air hops the mud strip in Earth's home as key A runs out* tries it
  four times with different jump lengths, from the edge of the strip: she never gets across.
  Earth's home is five tiles tall so a rider can climb aboard there, but the walls over both of its
  airlocks are rock to the ceiling.
- **The hatches as ways in.** Each shaft is six tiles above the crawl floor (Air jumps 3.75), and in a
  one-tile crawl nobody stands on anybody. Shortcut *Air jumps up her own hatch from the crawl*.
- **Two riders on one carry** (Air on Earth on Fire, straight through the lava and on into Air's
  home) needs 88 px; the doorway is 64.
- **Carriers walking in behind their rider** are let into a home that isn't theirs, and gain nothing:
  each home has one exit, its owner's, and a hatch out. Fire inside Earth's home cannot stand on mud.

## Length

The solution runs 28.4 s, under 30. The further phase planned from the start, and dropped: putting
**Fire's home inside Water's** as well (his water airlock behind her mist one, so that Air carries
two people into Water's home as Fire carries two into Earth's), which would also have removed the
walk through the crawl. Worked through, it has no solution: Fire must be outside to carry Air into
Earth's home and Air outside to carry Fire into Water's, so whichever goes in second has lost their
carrier, and the only way to cut that is a second freeze pad or a second hatch-in: another copy of
the same cut, which adds steps but nothing to see. The level keeps one back room. About 20 s of the
28 are the four key clocks (300 ticks each, the motor-off floor), which is also the time for
everyone else to move.

## Kinship with the campaign

Nearest in this repo is **Doorsteps** (three players), which this level extends: the same airlocks,
liquid doorsteps and freeze-pad cut. Different player counts may share; what is new here is the
nesting. In Doorsteps every door is in a room you can walk to and the only question is the order of
carries; here one door is inside another home, so a player has to be carried somewhere that is not
their goal, by a carrier who has to carry twice, and the carrier circle has four links with one of
them inside the other's house. In the campaign, **Undercurrent** (l25) has Fire and Water carry each
other through their pools, but there the liquid is distance and the carrier a ferry; here every strip
is one tile, and the carry is through time (the door coming down on the stack). **Kiln** (l18) has an
airlock, but opened by switches, with no carrier.

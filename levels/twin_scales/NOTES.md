# Twin Scales (4 players: Fire, Water, Earth, Air)

**Introduces:** two balances that look alike, a rope (pulley) on the left and a plank (seesaw) on
the right, that weigh Air differently. On the rope Air pulls with half a body, so Fire, Water or the
crate can lift her. On the plank she weighs a whole body, so only Earth can lift her, and anybody
light set against her only swings the plank level. Each balance has a key: a plate over its raised
pan. The hatch over the crate and the gate in the landing floor both want **both keys at once**.

## The intended solution

1. Air walks from the plank room to the rope and steps onto the rope's small pan (the 1-wide pan
   in the enclosed column). Water walks from the nook to the plank room. Earth steps onto the
   plank's left half (it sinks) and Water jumps onto the raised right half over Earth's head.
   That is the plank's key.
2. Fire steps onto the rope's big pan. Fire (1) outweighs Air (½), so Air rises and that is the
   rope's key. With both keys the hatch opens and the crate drops into the hall.
   (The gate opens too, but all four of you are holding something, so nobody can use it.)
3. **Fire lets go.** He jumps out of the pit, the rope runs back and Air comes down. Both keys go
   and the hatch and gate shut again. Fire hops over the crate and pushes it onto the big pan.
   The crate (1) lifts Air (½) and the rope's key is back, held by a crate this time.
4. Fire is the one left free. He walks into the gate, which is a door in the landing floor, and
   lands on a second door below it, which stays shut while the plank's key is held.
5. **Water lets go of the plank.** She jumps off the raised half. The lower door opens and Fire
   drops into the cellar. He walks to the far end and pulls the lever. The lever opens the
   trapdoor in the plank room, and it also counts as a key for the gate.
6. Water drops through the trapdoor and fetches her gem. Earth climbs out of the pit and drops
   through the gate, which the lever and the rope's key are still holding open. Air steps off
   the small pan into her alcove; its door opens only while the rope's key is held. Fire walks
   back to his door.

Recorded solve: 32.4 s (par 120 s).

## Why each player is needed

- **Air** is the only rider the rope can lift with anything but Earth on the big pan. Fire, Water
  and the crate all weigh 1 against her ½. If Water rides it with Fire anchoring, the two tie and
  a tied rope stays where it is.
- **Earth** is the only anchor for the plank. Fire, Water and Air all weigh 1 there, so any of
  them against another only swings it level. If Earth anchors the rope instead, the plank has no
  anchor (a stack of two on its 1-wide half would use up everybody).
- **Fire** (or Water: they are interchangeable) is the rope's first anchor, the only way to get
  the crate out, and then the one the crate frees, who goes through and pulls the lever.
- **Water** (or Fire) rides the plank. She has to let go at the right moment to drop Fire into the
  cellar, and then she needs Fire's lever to get out herself.

## The insight

The two balances only look alike. The rope weighs Air at half, so she rides the rope and the crate
is enough to hold her up. The plank weighs her whole, so it needs Earth. Send Air to the plank
"because she's the lightest" and the rope is left with Fire against Water, which never moves.

## The interlock

Step 3. Fire has to step off the rope he is holding down. That drops Air, shuts the hatch and the
gate, and throws away both keys the party has just built, so the crate can go on. A rope stays
where it is when the pans are even, but the crate can only be swapped in with Air at the bottom:
the big pan is the crate's only way onto the rope, and it is level with the floor only when the
rope is down. Step 5 is a second, smaller one: the plank pair give up their key to let Fire
through, and from then on they depend on him for the trapdoor.

## Likely failures and how players recover

- *Air on the plank, Water on the rope over Fire*: the rope ties and never moves (measured: Water on
  the small pan against Fire on the big pan, rope travel 0). Step off and swap. Scripted as a
  shortcut that must fail.
- *Earth anchors the rope under Fire or Water*: the rope rises, but the plank then has only light
  bodies, which swing it level. No key. Step off and swap.
- *The crate pushed onto the big pan with nobody on the small pan*: the rope runs down empty and
  the small pan rises with nobody aboard. Nobody can reach it now, because its column is closed
  on both sides and its roof is the pan itself. **This is the one mistake that needs a restart**,
  and the third hint says so ("Air has to be on the small pan, at the bottom, when it goes on").
- *Somebody walks onto the big pan while the small one is empty*: it sinks a little and the small
  pan stands a pixel proud. On the right the crawl is two tiles tall, so a hop clears that lip.
- *Somebody falls into a plank pit under a raised half*: the pit is two tiles deep, so they can
  jump out. If the plank comes level on top of them, a partner standing on the other half frees
  them.
- *Fire walks into the gate before the plank lets go*: he waits on the lower door. Nothing is
  lost.

## Shortcuts that were closed

- **Boarding the raised small pan from the side** (so that anybody could hold the rope's key against
  the crate, since a rope stays put when the pans are even): the small pan rises into a column with
  rock on both sides. On the right the crawl is two tiles tall, so nobody standing there can jump
  high enough. Air's alcove door opens only while somebody is already on the raised pan.
- **The crate on the plank** (it would make a rider that frees a player): the crate falls into the
  rope hall, and a one-tile step leads up to the landing, so it can never get there.
- **Holding the gate with a body**: the gate is a door in the floor, and the door under it opens
  only once the plank lets go.
- **Bypassing the lever**: the cellar and the hall of doors are four or more tiles below every
  floor, so nobody climbs back. The trapdoor opens only on the lever, and the lever is in the
  cellar.
- Scripted in `solution.mjs`: "Air rides the plank, Water rides the rope over Fire". It fails:
  the level is not completed.

## Kinship with the campaign

The nearest campaign level is **Counterpoise** (l53), a four-player pulley. There the puzzle is
how much weight to load. Here two balances are set side by side, and the puzzle is that they
disagree about one player. Among this repo's levels, *Makeweight* (a plank against a plate) and
*Half-Weight Keeper* (Air's half unit on a rope) are the closest. Neither puts a rope and a plank
together, which is the only place Air's weight changes.

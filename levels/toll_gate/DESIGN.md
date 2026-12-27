# Toll Gate — design (written before any JSON)

2 players, Earth + Air, motor OFF.

## Core (one sentence)
A seesaw is the gate: its right half lies in the floor of a one-tile crawl and its left half, out in
an open room, can only sink (rock rests on its last tile), so the crawl is sealed whenever the left
pan outweighs whatever stands on the right one: the gate lets you through only if you weigh at least
the toll lying on the other pan, and it seals again behind you.

core tag: `the-toll-on-the-far-pan-lets-through-only-the-heavier`
ideas: `plank-is-the-gate-the-toll-is-its-far-pan` (coined), plus the seesaw-sum rule
(`mass-adds-on-the-beam`) and a stone only Earth moves.

## The machine (measured from kit.mjs source)
- seesaw halves are solid 12 px planks; the heavier half sinks up to range*16 px, a tie returns to level.
- rock directly above the left half's last tile stops the left half rising, so the right half can
  never sink: states are only "tipped" (left heavier: right half 20 px up, the crawl over it has a
  12 px gap = sealed) and "level" (flush floor, crawl open).
- rock directly under the plank limits the tip to 20 px, so nothing can crawl under the wall.
- plank weights sum through heads: Air 1, Earth 2, crate 1, stone 3; Air on Earth = 3.

## Each player's job
- Earth: the only one who can move the stone (the heavy toll) and the heaviest walker (2).
- Air: the only one who can get round a gate without paying it (a glide over a sludge pit through a
  one-tile mouth that scrapes off any rider), so she is the one who reaches the far pan first and sets
  the toll for Earth; and her 1 is the casting weight that lets Earth (2) beat a toll of 3.

## Forced order / twist (draft, refined while building)
1. First toll is the stone (3). Earth alone (2) cannot pay it. Air glides round, stands on the far end
   of the right pan, and with Earth on the near end the pan ties 3:3 -> level -> Earth walks through.
2. Through, Earth is in the room with the second gate's toll pan and must set the toll for Air's
   gate... (counter-intuitive step: the stone has to be put BACK onto a pan as a toll to lift a
   partner/plank, not taken off).
3. Exits need the stone on its plate at the end, so the stone is wanted both as toll and as key.

## Plausible wrong plans
- Earth pushes the stone off the toll pan first: the stone is wedged against the wall on the pan, so it
  cannot be pushed off from the near side.
- Air rides on Earth into the crawl: the crawl is one tile high, the rider is scraped off (she stays on
  the pan, so this actually works as the 3 -- but then she is left behind the sealed gate).

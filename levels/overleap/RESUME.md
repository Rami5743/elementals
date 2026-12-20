# Overleap — resume notes

## Design
A shuttle runs from the start bank through a slit at the foot of a wall that only its deck fits, then on over a deep pit to the far dock: anyone riding it is scraped off at the wall, so every crossing is a jump off the moving shuttle, over the wall, and a landing back on the same shuttle as it comes out of the slit (only Air's glide is slow enough to meet it, so everyone else crosses on Air's head). The shuttle runs only while it is powered from one bank, and goes home when the power drops, so whoever powers a crossing cannot be on it, and the power has to be handed across the wall before the last ones can go.

Draft (before JSON): Earth powers trip 1 from the near heavy plate; Air carries two over and lands on the shuttle; a far-bank partner takes over the power from a plate only their element can reach; Air rides home (jumping the wall the other way) for Earth; Earth on Air's head is trip 2. Motor beats: the jump-and-landing on the shuttle (retryable: a miss drops you into the pit, whose floor runs you back under the wall to the start).

## What passes
`node kit.mjs check overleap`: the solution plays all three trips, 39.7 s, no deaths, every player needed. No gems, NOTES, meta or shortcuts yet.
Probes: a rider on the 1-wide shuttle is scraped off at the wall and the shuttle slides on; Air falls straight down the shaft with a rider (no glide: the glide is only ~1.6 px/tick down) and glides onto the deck in the low tunnel; Earth hopping on Air climbs the 0.9 breeze. `go(c, x)` aims at the centre of tile x.

## What fails
Nothing in check. Still to do: gems (tools/gem-spots.mjs), shortcuts (boost over the wall, riding through, Earth crossing early, two riders), recovery.mjs, NOTES.md, meta.json, hints, par, novelty, build+catalog.

## Next
Gems, then shortcut scripts, then recovery.mjs.

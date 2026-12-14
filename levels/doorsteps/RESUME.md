# Doorsteps: resume notes (3p Fire+Water+Air, motor off, order 421)

## Design
Every home is behind an airlock (two doors back to back on one timed key, never open together) whose
outer doorway floor is a one-tile strip of SOMEBODY ELSE's liquid: only that owner can stand there, so
only they can be the doorstop the outer door shuts on, and the home's owner gets through only riding
on their head (Water carries Fire over water, Air carries Water over mist, Fire carries Air over lava).
The carrying runs in a circle (nobody can be the last one home), and the one way out is Water's freeze
pad INSIDE her home, which turns Fire's water doorstep to ice so he can stand in it alone: so the order
is Water (on Air), then Air (on Fire), then Fire alone on the ice.

Layout plan: west room (spawns; Air's home airlock on its west wall with a lava step, Water's home
airlock on its east wall with a mist step, timed button B1 between), east room (Fire's home airlock
with a water-pool step, button B2), joined only by a one-tile crawl under everything (no carrying
between rooms). Each home has a hatch down a 4-tile shaft into the crawl (a way out, never in), so
every wrong order costs a trip, never the level. No ice blocks, firewalls or cracked floors.

## What passes
check: no problems; solved in 28.5 s, 3/3 gems, par 60 s; three shortcuts fail for the designed
reasons. recovery.mjs: four wrong orders all win with nobody dead. novelty: PASS (invented)
(doorstep-owner-is-the-only-wedge, carriers-in-a-circle added to tools/ideas.mjs). audit --fast: ok.
NOTES.md written, with the length line (under 30 s). build.mjs and catalog.mjs run.

## What fails
Nothing.

## Next
Finished.

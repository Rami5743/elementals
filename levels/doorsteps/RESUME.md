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
check: solved in 28.5 s, 3/3 gems, no deaths, nobody can idle; three shortcuts fail for the designed
reasons (Air stopped at the lava airlock's edge when hopping as the key runs out; Air cannot climb her
hatch from the crawl; Fire dies following Water onto her unfrozen water doorstep). A brute-force probe
(scratchpad hopprobe.mjs) found no hop through any airlock for any non-owner at any moment.
Airlock doors are 2 tall (a 3-tall outer door left both doors part-open long enough to worry about).

## What fails
Nothing in check except the NOTES.md warning. Under 30 s: NOTES must carry the length line.

## Next
recovery.mjs (wrong orders: Fire first on Water; Fire home over the ice before carrying Air; Air first
on Fire; rider steps off early), NOTES.md, meta.json, sign + hints, novelty, review checklist, build.

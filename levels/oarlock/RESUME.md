# Oarlock — resume notes

## Design (two sentences)
Water + Air, motor off: a boulder floats in a one-tile tunnel whose first half is Water's lake and second half Air's mist; nobody can push a float, but each half has a shutter (a wide door, inverted on a seat in a bay over that liquid) that shoves it east while the liquid's owner sits in the bay beyond the stone. Air carries Water over a mist strip to reach her bay, Water carries Air over a water strip under a low roof, and the stone's last stop is the heavy plate that opens the exit gate.

## What passes
`node kit.mjs check oarlock`: no problems, solved in 18.8 s (v2, two oars). Generator: scratchpad oarlock/gen.mjs (v2).

## What fails
Nothing in check. Design is too short (<20 s) and too linear: each player rows once.

## Next
Add a real interlock (e.g. the rower ends behind the stone and must be fetched; Air's oar closed early blocks the stone short of the mist). Then shortcuts, gems, par = 2x, NOTES, recovery.mjs, novelty, build+catalog.

# RESUME — ember_kite

## Design
Two kites that hold each other's doors: Fire hangs in a gale out of his own lava and holds Air's
gate; Air hangs in her breeze and holds the hatch out of Fire's shaft, so Fire can light the torch
over the exit pit and get back in before the one far clock ends, then be the kite for her way home.

## What passes
`check`: no problems, 24.4 s, 2/2 gems, par 3000, 3 shortcuts fail for the right reasons.
recovery.mjs: 4/4 cases win. novelty: PASS (invented, kites-hold-each-others-door). audit: ok.
Windows: gate 214 ticks after Air leaves the turbine (slack 113); roof hatch 279 (slack 97 with gem).

## What fails
Nothing known.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit with the generated files, push.

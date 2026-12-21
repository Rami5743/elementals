# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (runs only while nobody aboard stands) has two stretches of its brake band wired to gates: Y at the near end opens the room door, X in mid-lane opens the far gate, so whoever opens a gate this way has parked the ferry and cannot ride to it; the level opens with a crate parked at X (gate open, ferry out of reach), Air glides out and must push the stand-in off, parks at Y to let Fire out, Fire parks at X so Air can glide through, Air holds the gate from the far turbine, and at the end a breeze lifts Air with Fire on her head to the exit loft.

## What passes
`check`: no problems, 22.0 s, 2/2 gems, five shortcut scripts fail for the blocked reason. recovery.mjs: six mistakes recovered and won, plus the stranding check (Air cannot run back through the gate once Fire is over).

## What fails
Nothing. Still to do: NOTES.md, meta.json, hints, par 2700, novelty key in tools/ideas.mjs, review checklist, build + catalog.

## Next
meta.json + ideas.mjs key, `node tools/novelty.mjs hop_scotch`, NOTES.md, hints/par, then build/catalog.

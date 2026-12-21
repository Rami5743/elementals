# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (runs only while nobody aboard stands) has two stretches of its brake band wired to gates: Y at the near end opens the room door, X in mid-lane opens the far gate, so whoever opens a gate this way has parked the ferry and cannot ride to it; the level opens with a crate parked at X (gate open, ferry out of reach), Air glides out and must push the stand-in off, parks at Y to let Fire out, Fire parks at X so Air can glide through, Air holds the gate from the far turbine, and at the end a breeze lifts Air with Fire on her head to the exit loft.

## What passes
`check`: no problems, 22.0 s, 2/2 gems, five shortcut scripts all fail for the blocked reason (Air parks and glides herself; stack glide off X; head-held room door; nobody on the turbine; head-held far gate). Keys widened to 5 tiles (parking windows about 2 s). Air's glide from the lip reaches only ~9.5 tiles under the lane roof (no coyote jump there).

## What fails
Nothing in `check`. Still to do: recovery.mjs, NOTES.md, meta.json, hints, par 2700, novelty key in tools/ideas.mjs, build + catalog.

## Next
recovery.mjs (Air misses the first glide; Fire falls off the ferry; Air parks and glides herself; Fire unparks early; Air leaves the turbine early; Fire drops back down the breeze shaft), then notes/meta.

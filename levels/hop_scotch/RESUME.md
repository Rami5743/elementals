# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (runs only while nobody aboard stands) has two stretches of its brake band wired to gates: Y at the near end opens the room door, X in mid-lane opens the far gate, so whoever opens a gate this way has parked the ferry and cannot ride to it; the level opens with a crate parked at X (gate open, ferry out of reach), Air glides out and must push the stand-in off, parks at Y to let Fire out, Fire parks at X so Air can glide through, Air holds the gate from the far turbine, and at the end a breeze lifts Air with Fire on her head to the exit loft.

## What passes
`check`: no problems, solved in 21.8 s (near-room door + Y beat, loft finale added). One ? note on the room door, a false alarm by measurement (door rests at Air's 28 px; Fire is 30 and cannot follow).

## What fails
Nothing in `check`. Still to do: gems, shortcut scripts, recovery.mjs, NOTES.md, meta.json, hints, par, novelty.

## Next
gem-spots, shortcuts (Air parks and glides herself; stack glide off X; head-held room door; nobody on the turbine), recovery.mjs, notes/meta.

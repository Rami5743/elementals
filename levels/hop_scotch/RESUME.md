# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (runs only while nobody aboard stands) has two stretches of its brake band wired to gates: Y at the near end opens the room door, X in mid-lane opens the far gate, so whoever opens a gate this way has parked the ferry and cannot ride to it; the level opens with a crate parked at X (gate open, ferry out of reach), Air glides out and must push the stand-in off, parks at Y to let Fire out, Fire parks at X so Air can glide through, Air holds the gate from the far turbine, and at the end a breeze lifts Air with Fire on her head to the exit loft.

## What passes
Everything. `check`: no problems, 22.0 s (par 45 s), 2/2 gems, five shortcut scripts fail for the blocked reason. recovery.mjs: six mistakes recovered and won, plus the stranding check. `node tools/novelty.mjs hop_scotch`: PASS (invented), key parker-opens-what-the-ferry-cannot-reach. `node tools/audit.mjs --fast`: ok. build.mjs and catalog.mjs run.

## What fails
Nothing. The ? note on the room door is answered in NOTES.md and scripted as a shortcut (the door rests at Air's 28 px; Fire is 30).

## Next
Finished. If revisited: the level is 22 s; NOTES.md names the further phases tried (return trip, reversed second lane, lava moat) and why they were dropped.

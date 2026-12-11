# Landing Party — resume notes

## Design (two sentences)
Fire, Earth and Air cross a sludge chasm twice by Air's glide, and each flight's launch gate and
landing shelf hang on one key in opposite senses (held: gate open, landing retracted; let go: gate
shuts, landing slides out), so the keyholder must let go while the glider is already in the air.
Earth keys flight 1 from START (heavy plate) while Air carries Fire to the tower; Fire, from a lava
seat in the tower, runs out a drawbridge for Earth, then keys flight 2 from a second lava seat while
Air carries Earth to FAR, where Earth's heavy plate runs out the last drawbridge for Fire.

Layout plan: START top-left (launch room, gate G1 facing right, heavy plate P1); MIDDLE tower on the
right (landing L1 on its west face, lava seat S1 -> drawbridge B1 to START, launch room with gate G2
facing left and lava seat S2); FAR mid-left under START (landing L2 on its east face, heavy plate P3
-> drawbridge B2 to MIDDLE, the three exits). Chasm floor is sludge; checkpoints before each flight.
Motor: two flights, the release window is the flight time minus the landing's run-out (aim >= 90
ticks). Measured: glide with a rider descends 0.47 tiles per tile at 0.106 tiles/tick; wide doors
keep their left edge and extend rightward when shutting.

## What passes
Full intended route solves (24.9 s, no gems yet), each player necessary (idle tests fail as they
should). Flight 1 lands about x=22.4 on L1, flight 2 about x=15.5 on L2.

## What fails
Nothing fails yet, but: solve time under 30 s, no gems, par still 6000, flight 2's release window
only about 65-85 ticks (L2 grows from the FAR side while the glider lands on its far end), no
shortcut scripts, no NOTES/meta, no recovery script.

## Next thing to try
Make the landings rows of 1x1 hatches (an upright door's top surface exists from the first tick
of closing), so the window becomes the whole post-gate flight (about 95-105 ticks). Then shortcut
scripts (doorstop walk-off at each gate, Fire dismount), gems via tools/gem-spots.mjs, NOTES, meta.

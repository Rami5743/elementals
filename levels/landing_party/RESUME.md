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
`check`: no problems, solved in 24.7 s, each player necessary. Landings are rows of 1x1 hatches.
Measured release windows (scratchpad window1.mjs / window2.mjs): flight 1 lands for Earth leaving
the plate at ticks 38-137 (takeoff about 50), flight 2 for Fire leaving the seat at 966-1093.
Early releases never kill (the gate shuts before take-off, or the stack slips out under it).

## What fails
Nothing in `check`; still missing: gems, par, shortcut scripts (doorstop + walk-off at g1 and g2),
NOTES.md, meta.json, hints/signs, recovery.mjs, solve time 24.7 s (aim 30+).

## Next thing to try
Factor Air's script into phases so shortcut scripts can swap in a doorstop walk-off; add the two
doorstop shortcuts; then gems via tools/gem-spots.mjs.

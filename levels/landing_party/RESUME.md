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
level.json validates; spawns safe (milestone 2). Generator: scratchpad landing_party/gen.mjs
(two chasms stacked: upper for flight 1 rightward, lower for flight 2 leftward, rock band between).

## What fails
`check`: solution.mjs has no scripts for this group (still the scaffold).

## Next thing to try
Write solution.mjs: flight 1 (Earth on p1, Fire on Air's head, launch through g1, Earth steps off
mid-flight), then probe the release window.

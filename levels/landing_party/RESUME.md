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
Finished with a third flight (second HOLD). `check`: no problems, 34.7 s, 3/3 gems, par 4200, four
shortcuts fail for the right reasons (gate-holds at each of the three flights, Fire smuggled out by
Air's way home). recovery.mjs 7/7. novelty PASS (invented). Windows about 100 / 120 / 120 ticks.
g2 and the l2 hatches answer to s2 (Fire) or p3 (Earth, far room); b2 is gone; Air goes back by
the far room's high opening for Fire, and Earth keys the third flight from the landing side.

## What fails
Nothing. Late releases are deaths by design (checkpoints before the flights); a release in the
four ticks exactly at flight 1's take-off also kills. Three release moments, one over the
guideline's two (all wide windows of the same kind).

## Next thing to try
Nothing pending; review feedback only. Generator in the scratchpad (landing_party/gen.mjs).

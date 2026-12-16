# RESUME — key_in_the_car (3p Fire + Water + Earth, motor OFF, order 437)

## Design
A one-wide lift has a heavy plate at BOTH stops, so whatever heavy rides in the car is a key at
whichever end it stands: at the bottom it opens Fire's lava cell (where the hold-button that runs the
lift is), at the top the gate to the exits. Fire can only leave his cell while a heavy load waits at
the bottom, so the stone has to be dropped DOWN the shaft into the car to free him, and ride back up
under him as the exit key, with Water on the top lever.

Plan (paper): hall floor row 20, gallery floor row 7 (13 tiles: no boost reaches), shaft 1 wide.
P = heavy plate at the bottom landing -> G (cell door, sludge under it). Q = heavy plate at top stop
-> X (exit gate, sludge under it). Hold button in Fire's lava cell + Water's lever in a raised water
nook upstairs both power the lift. Boulder starts upstairs; it can enter the car only by falling down
the open shaft (no wall beside the top stop, so pushing it over the car at the top just crosses it).
Intended: Earth boards -> G opens -> Fire into cell -> Fire holds -> Earth up -> release -> Earth drops
stone down shaft into car -> Water rides on stone (Fire holds) -> Water to lever -> Fire releases ->
car down with stone -> G opens -> Fire out, onto stone -> Water lever on -> up -> X open -> exits.

## What passes
check: no problems, 31.6 s, par 3900 (2x), 3/3 gems, every player necessary, no-stone shortcut fails
at the shut home gate. recovery.mjs 4/4. novelty PASS (invented: car-load-is-a-key-at-both-ends).
audit --fast: ok. Car speed 3, starts at the top with `invert`; landing in rock; chute (not sludge)
under the home gate; plain floor under the cell gate (holding it skips nothing, NOTES says why).

## What fails
Nothing.

## Next
Done unless review feedback: build + catalog are run in the final commit.

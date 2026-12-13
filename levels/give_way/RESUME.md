# Resume: give_way

## Design
Two stones go down one chute whose gate opens while Fire stands on a plate in the stone's path; he must jump clear onto his lava ledge once it is through, twice. The first stone has to be let all the way through (Water is locked out) so it overruns onto the far key C, which opens Water's door; the second is stopped by Water standing in its way so it rests on the key E that opens Fire's door.

## What passes
`node kit.mjs check give_way`: no problems, solved in 21.4 s. Give-way window measured ~100 ticks (1.7 s). Trapdoor B is a 1.5-tile stilt door: full-speed stones cross, pushed stones fall (measured).

## What fails
Nothing fails. One `!` warning on doorW is a false positive (rock directly above it; the open row above that is Fire's sealed lane). No gems, shortcuts, NOTES, meta, recovery yet.

## Next
Shortcut scripts (Earth down the chute to C; Fire stands firm; Earth pushes a stalled stone on; Water up the tube to P1), gems, par, hints, recovery.mjs, NOTES, meta, novelty, build, catalog.

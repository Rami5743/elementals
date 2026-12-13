# Resume: give_way

## Design
Two stones go down one chute whose gate opens while Fire stands on a plate in the stone's path; he must jump clear onto his lava ledge once it is through, twice. The first stone must be let all the way through (Water is locked out) into the pit on key C, which opens Water's door; the second is stopped by Water standing on her pool so it rests on key E, and Earth's door home wants both keys held at the end, so neither stone can be stood in for.

## What passes
`node kit.mjs check give_way`: no problems, solved in 21.4 s. Give-way window ~100 ticks (Fire may jump 15–115 ticks after the gate starts opening). Overrun with Water absent drains to the tunnel; stone 1 always lands in the pit.

## What fails
Nothing fails. Three shortcut scripts fail for the intended reasons. `!` warnings on doorW and doorE are false positives (probed: nobody passes either while shut).

## Next
Gems, par, hints, recovery.mjs, NOTES, meta, novelty, build, catalog.

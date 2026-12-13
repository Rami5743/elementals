# Resume: give_way

## Design
Two stones go down one chute whose gate L opens while Fire stands on plate P1 in the stone's path; he must jump up the chimney onto his lava ledge once it is through (gate G beyond the plate opens only while he is up there), twice. The first stone must run all the way (Water is locked out) into the pit on key C, which opens Water's door; the second is stopped by Water on her pool so it rests on key E, and Earth's door home wants both keys held at the end, so neither stone can be stood in for.

## What passes
`node kit.mjs check give_way`: no problems, 21.6 s, 4/4 gems, par 45 s, three shortcuts fail for the intended reasons. `node levels/give_way/recovery.mjs`: all five cases win. Give-way window 15–118 ticks after L starts opening (104 ticks, 1.73 s).

## What fails
Nothing. `!` warning on doorE is a false positive (probed: nobody passes it shut).

## Next
NOTES.md, meta.json, ideas key, novelty, review checklist, build, catalog.

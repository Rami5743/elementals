# Resume: Weight Upstairs (weight_upstairs, renamed from ballast_climbs), 3 players (Fire, Water, Earth), motor OFF, order 453

## Design
On the rope Fire + Water weigh exactly Earth (a tie), so lifting Earth needs the crate too, and the crate starts downstairs: the pair's first ride down must haul the crate UP before their second can haul Earth up.
Fire floats the crate out of its lava dock, Water freezes the strip it crosses, Earth opens the dock gate by sitting in the crate's own cage at its bottom stop (so the crate only ever drops while that cage is there); Fire and Water climb one gale shaft at the east end through stacked one-tile crawls of their own liquid.

## What passes
`node kit.mjs check weight_upstairs`: No problems, 34.6 s, 3/3 gems, both shortcut scripts fail for the right reason. `node levels/weight_upstairs/recovery.mjs`: all 4 mistakes recover and win.

## What fails
Nothing. Novelty PASS (invented). Not yet done: NOTES.md, build/catalog.

## Next
ideas.mjs `makeweight-rides-up-first`; meta.json (order 453, mind); NOTES.md; novelty; tools/build.mjs + tools/catalog.mjs; commit, push.

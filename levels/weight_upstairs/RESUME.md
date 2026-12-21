# Resume: Weight Upstairs (weight_upstairs, renamed from ballast_climbs), 3 players (Fire, Water, Earth), motor OFF, order 453

## Design
On the rope Fire + Water weigh exactly Earth (a tie), so lifting Earth needs the crate too, and the crate starts downstairs: the pair's first ride down must haul the crate UP before their second can haul Earth up.
Fire floats the crate out of its lava dock, Water freezes the strip it crosses, Earth opens the dock gate by sitting in the crate's own cage at its bottom stop; Fire and Water climb one gale shaft through one-tile crawls of their own liquid.

## What passes
Everything: `node kit.mjs check weight_upstairs` No problems (34.6 s, 3/3 gems, both shortcuts fail for the right reason); `node levels/weight_upstairs/recovery.mjs` 4/4 recover; `node tools/novelty.mjs weight_upstairs` PASS (invented); audit ok; tools/build.mjs and tools/catalog.mjs run.

## What fails
Nothing.

## Next
Finished. Only playtest feedback would change it.

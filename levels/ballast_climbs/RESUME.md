# Resume: Ballast Climbs (ballast_climbs), 3 players (Fire, Water, Earth), motor OFF, order 453

## Design
On the rope Fire + Water weigh exactly Earth (a tie), so lifting Earth needs the crate too, and the crate starts downstairs: the pair's first ride down must haul the crate UP before their second can haul Earth up.
Fire floats the crate out of its lava dock, Water freezes the strip it crosses, Earth holds the dock gate from a heavy plate in the very pit his cage lands in; Fire and Water climb one gale shaft at the east end through stacked one-tile crawls of their own liquid (Earth can never enter: a hopping Earth on Fire's head would ride an enclosed 2.0 gale to the top, probed).

## What passes
`node kit.mjs check ballast_climbs`: No problems, solved in 31.4 s, all partner tests pass.

## What fails
Nothing in check. Not yet done: gems (0 now), shortcut scripts, recovery.mjs, NOTES.md, meta.json, novelty, build/catalog.

## Next
gem-spots.mjs for one gem each; shortcuts (pair rides down for Earth = tie; Earth boost in shaft; crate left out); recovery.mjs; NOTES/meta; ideas.mjs key `makeweight-rides-up-first`.

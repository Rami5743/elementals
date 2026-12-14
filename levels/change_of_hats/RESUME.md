# Resume: Change of Hats (Fire + Air, motor off, order 420)

## Design
In a 2.7 gale Air rises wearing the crate but Fire wearing it sinks (measured), so the one crate
goes up the wind only on Air's head and down it only on Fire's: it must first be sent down a chute
to the only hat stand (over lava, reachable only by Air standing on Fire), ride up on Air, change
heads on a shelf at the top, and ride down on Fire into the vault, where it lands on the plate that
stills the down-wind so Air can follow.

Map plan: L (start, x 9-22) | lava pocket with the hat stand (23,15) under a chute, 1-tile lava
passage (24,17) to gale G1 (x 25, always on) | balcony at G1's top 9 tiles over U | U (floor row
12): crate start, shelf X, drop hole to L behind step+lintel (no crates, no hats), crawl to the
chute (crates and bare players only), G2 mouth (x 7) behind a step and a 2-tile passage | V below
U (x 2-7): G2 column bottom = plate P (inverted to G2), crawl west scrapes Fire's hat onto P,
Fire's exit at the crawl's end, Air's exit on the ledge above the crawl.

## What passes
Full solution runs: solved in 25.3 s with both gems, par 3300, no deaths, both idle tests pass.
2.7 downwell; hatted Air rises in the 2.7 updraft (core verified in the real map).

## What fails
No gems yet; par still 6000; no shortcut scripts, NOTES, meta, recovery.mjs.

## Next
Gems (tools/gem-spots.mjs), par = 2x rounded up to 300, shortcuts (Air alone to the stand,
crate pushed into the downwell, Air rides down on Fire's hat), recovery.mjs, NOTES, meta, novelty.
Generator: scratchpad/change_of_hats/gen.mjs (level.json is the source of truth if lost).

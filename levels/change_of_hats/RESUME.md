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
check: no problems, solved in 25.9 s with both gems, par 3300; four shortcut scripts all fail for
the intended reason; recovery.mjs: three cases ok.

## What fails
Nothing in check. Still to write: meta.json, NOTES.md, ideas.mjs key, signs/hints.

## Next
meta + NOTES + coin `hat-rises-on-air-sinks-on-fire` in tools/ideas.mjs, novelty, review
checklist, audit --fast, build.mjs, catalog.mjs. Generator: scratchpad/change_of_hats/gen.mjs.

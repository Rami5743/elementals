# Draught Excluder: resume notes

## The design
The curtain in the room's one-tile door tunnel runs the wind outside, opens Water's exit inside and
shuts the door in front of it, so whoever keeps the wind is shut in; the crate that relieves Water
has to be floated into the curtain from outside by Water herself, after which she can only get back
in over the wall: on Air's head up the wind the crate now keeps, and down the crate's own shaft.

## What passes
Everything: `node kit.mjs check draught_excluder` no problems (23.4 s, par 50 s, 2/2 gems, three
shortcut proofs); `recovery.mjs` four mistakes recovered in place; `node tools/novelty.mjs`
PASS (invented); `tools/audit.mjs --fast` ok; `tools/build.mjs` and `tools/catalog.mjs` run.

## What fails
Nothing.

## Next
Done. Playtest with people if possible: the one real hazard is Air stepping into the two-tile canal.

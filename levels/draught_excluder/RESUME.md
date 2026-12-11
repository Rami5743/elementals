# Draught Excluder: resume notes

## The design
The curtain in the room's one-tile door tunnel runs the wind outside, opens Water's exit inside and
shuts the door in front of it, so whoever keeps the wind is shut in; the crate that relieves Water
has to be floated into the curtain from outside by Water herself, after which she can only get back
in over the wall: on Air's head up the wind the crate now keeps, and down the crate's own shaft.

## What passes
`node kit.mjs check draught_excluder`: no problems, solved in 23.4 s (par 50 s), 2/2 gems; three
shortcut scripts fail for the right reasons; `node levels/draught_excluder/recovery.mjs`: four
mistakes recovered in place; `node tools/novelty.mjs draught_excluder`: PASS (invented).

## What fails
Nothing. Not done yet: NOTES.md, review checklist write-up, audit, build/catalog.

## Next
NOTES.md, then `node tools/audit.mjs --fast`, `node tools/build.mjs`, `node tools/catalog.mjs`.

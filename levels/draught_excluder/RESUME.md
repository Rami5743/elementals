# Draught Excluder: resume notes

## The design
The curtain in the room's one-tile door tunnel runs the wind outside, opens Water's exit inside and
shuts the door in front of it, so whoever keeps the wind is shut in; the crate that relieves Water
has to be floated into the curtain from outside by Water herself, after which she can only get back
in over the wall, on Air's head, up the wind the crate now keeps.

## What passes
`node kit.mjs check draught_excluder`: no problems, solved in 25.6 s (par 55 s), 2/2 gems; three
shortcut scripts fail for the right reasons. `node tools/novelty.mjs draught_excluder`: PASS
(invented). The crate now drops from the loft onto the window sill (Air follows it in safely) and
can only ever move toward the curtain.

## What fails
Nothing. Not done yet: NOTES.md, recovery.mjs, review checklist write-up, build/catalog.

## Next
NOTES.md; recovery.mjs (Water steps off early; Air rides while nobody keeps; crate sealed with Air
inside; Water tries the door from inside); build + catalog; audit.

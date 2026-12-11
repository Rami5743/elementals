# Draught Excluder: resume notes

## The design
The curtain in the room's one-tile door tunnel runs the wind outside, opens Water's exit inside and
shuts the door in front of it, so whoever keeps the wind is shut in; the crate that relieves Water
has to be floated into the curtain from outside by Water herself, after which she can only get back
in over the wall, on Air's head, up the wind the crate now keeps.

## What passes
`node kit.mjs check draught_excluder`: no problems, solved in 27.6 s (plain scripts, no gems yet). The chute now drops the crate right outside the door, where it can only ever be pushed west (nobody can stand in the door tile behind it), so the crate can never be lost.
Generator: scratchpad/draught_excluder/gen.mjs (also reproduced by level.json itself).

## What fails
Nothing in check. Not done yet: gems, NOTES.md, meta.json, shortcut scripts, recovery.mjs,
companions, novelty, build/catalog.

## Next
gem-spots for one gem each; shortcut scripts (Air keeps / Water rides; Air pushes the crate; Water
climbs back in from Air's head; head-holding the doors); NOTES.md; recovery.mjs.

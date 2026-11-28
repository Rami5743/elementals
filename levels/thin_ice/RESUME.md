# Thin Ice — resume notes

**Design in two sentences.** Everyone files along a corridor one tile high, where nobody can pass
anybody except under a nook above the line; Water's freeze pad and the door off the far shore of
her pool hang on the same nook, wired inverted, so the pool is ice only while the way off it is shut:
the party walks out onto the ice and queues at the shut door, Water steps aside off the pad, and the
door opens on a three-second thaw that Fire has to melt an ice block inside of before the queue
behind can get off. Beyond, Air stands aside on a turbine nook to hold the vault gate while Earth
goes through to a heavy plate that holds it from the far side for Air.

Ideas: `ice-while-the-way-off-is-shut` (invented, add to tools/ideas.mjs), `stand-aside-is-the-switch`
(new at 4p), `twist-order`. Motor: the thaw window (one precision moment).

(The first draft, Fire's ice that survives exactly one running pass, is measured and true — 17 of 20
melt ticks per one-tile block — but any level built on it can be lost for good by one hesitation on
the ice, so it was dropped.)

## Status
- Two pools now (Water has to lead at both pads and ends last after each). `check`: No problems,
  solved in 30.9 s.

## Next
- Tune the thaw so queueing on the ice (the intended two-half crossing) is needed, not just running
  from the bank; write shortcut scripts; NOTES.md, meta.json, ideas.mjs key; build + catalog.

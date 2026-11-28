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
- Pools are 6 tiles, thaw 190 ticks; doors are wide (w2 h1) because a one-tile door can be held
  open by a body standing in it (measured) and a wide one shoves the body out and shuts.
- `check`: No problems, 31.4 s. Shortcuts proved: crossing the first pool from the bank (Earth
  drowns), Earth jamming the gate for Air (Air cannot get through).

## Next
- NOTES.md, meta.json, ideas.mjs key, novelty, build, catalog.

# Homeward: resume notes

## Design (two sentences)
Earth is the only one who can work the one-way gate east, and only with one partner on his head, so he has to come home twice; his only way home is a loft that Air must lift him into (and Air is then stuck up there until Water, across, sits in her pool seat and opens the loft's east door) and whose west door only Fire, standing in his lava seat on the west bank, can hold open. So the crossing order is forced and not readable: Air first, Water second, Fire last; a reverse gate (Earth plus a passenger, back west) undoes any wrong crossing.

## What passes
`check`: no problems, solved 39.9 s, every player necessary, 4 shortcut scripts fail for the right reasons (Earth alone, Air down the thermal, Air through the shut loft door, Water tailgating dies in the mud). `recovery.mjs`: 4 cases win (Fire first, Water first, Fire second, Air follows Earth west). Generator: `levels/homeward/gen.mjs`.

## What fails
Warnings "can jump over door loftEast": false positive (the check's runner falls down the thermal shaft into the east hall). No gems yet, par placeholder, no NOTES/meta/hints/signs.

## Next
Gems via tools/gem-spots.mjs, par = 2x rounded up to 300, hints, a sign, NOTES.md, meta.json, ideas.mjs key, novelty, review checklist, build.mjs, catalog.mjs.

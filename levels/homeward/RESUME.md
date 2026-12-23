# Homeward: resume notes

## Design (two sentences)
Earth is the only one who can work the one-way gate east, and only with one partner on his head, so he has to come home twice; his only way home is the loft, which Air must lift him into (Air is then shut up there until Water, across, sits in her booth and opens the loft's east door) and whose west door only Fire, sitting in his lava booth on the west side, holds open. So the crossing order is forced and not readable: Air first, Water second, Fire last; an upper gate (Earth plus a rider, back west; or Earth alone when all three others wait west) undoes any wrong crossing.

## What passes
`check`: no problems, solved 43.1 s, 4/4 gems, par 90 s, every player necessary, 4 shortcut scripts fail for the right reasons. `recovery.mjs`: 6 cases win (Fire first, Water first, Fire second, Air steps back off Earth leaving him east alone, Air up the thermal alone, Air follows Earth west). Generator: `levels/homeward/gen.mjs`.

## What fails
Warnings "can jump over door loftEast": false positive (the check's runner falls down the thermal shaft into the east hall). No NOTES/meta yet.

## Next
Signs for the rescue, NOTES.md, meta.json, ideas.mjs key, novelty, review checklist, build.mjs, catalog.mjs.

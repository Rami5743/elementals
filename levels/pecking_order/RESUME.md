# Pecking Order: resume

## The design in two sentences
A one-wide loop lift climbs a shaft shut by three hatches and a block of ice; a loaded lift stops under a shut hatch (an empty one runs through), only the top of the tower is then level with the ledge beside it, and each hatch latches open when its owner steps off there into a pocket of their own liquid (lava, water, mist). The ice at the top melts only for Fire's head, and Fire also owns the lowest hatch, so the first ride is a tower dealt from the top (Fire, Water, Air) and the second has Fire on top.

## What passes
`node kit.mjs check pecking_order`: no problems, 32.0 s (par 60 s), dry ledges left and owner pockets right, idle tests pass. Only one element barrier now (the ice); the first draft had four and failed the audit.

## What fails
Nothing in check. Still to do: gems, par, shortcut scripts, NOTES.md, meta.json, recovery.mjs, novelty, build + catalog.

## Next
Audit, then gems via tools/gem-spots.mjs, then shortcuts.

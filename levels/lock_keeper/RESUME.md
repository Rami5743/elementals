# Lock Keeper: resume notes

## Design
Earth + Water, two lifts that each come down onto the plate holding the other player's floor hatch open; a lift never crushes, so the holder must step off (shutting the hatch over the partner below) before it can land and carry them. Round 1 Earth holds a heavy plate while Water drops to lever 1; round 2 Water holds a plate standing in her pool while Earth drops to lever 2.

## What passes
check: no problems, 20.4 s, both gems, 3 shortcuts fail for the right reason, partners pass. recovery.mjs: 4 mistakes all recover. Novelty PASS (new here). audit --fast ok. NOTES.md (with length line) and meta.json written.

## What fails
Nothing.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit with the level, push.

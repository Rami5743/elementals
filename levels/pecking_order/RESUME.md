# Pecking Order: resume

## The design in two sentences
In a one-wide loop-lift shaft every block yields only to the head on TOP of the tower (ice to Fire, flames to Water); the hatch is latched by a vane on the ledge under it that only Air turns, and a loaded lift waits forever under a block it cannot open while an empty one runs straight through. Fire is needed at the first and the last block, so the first ride is a tower of Air, Water, Fire dealt from the top (each steps off onto the ledge under the block they can't open) and the second ride has Fire on top.

## What passes
`node kit.mjs check pecking_order`: no problems, solved in 43.8 s (par 60 s), co-op idle tests pass. No gems yet, no shortcuts yet, no NOTES/meta/recovery yet.

## What fails
Nothing in check. Still to do: gems (one per player, gem-spots), par to 2x rounded, shortcut scripts (one-ride tower, Air on top first, jumps from heads in the bay), NOTES.md, meta.json, recovery.mjs, novelty, build + catalog.

## Next
Gems via `node tools/gem-spots.mjs pecking_order`; then shortcuts; then the notes.

# RESUME: wrong_floor

## Design
Earth must ride the rope's counterweight pan down to lift the stone, but only Earth can push it off at the top, so a brake (two 1x1 doors on Air's turbine) catches it there while Fire flies Earth back up the lava flue. See DESIGN.md (older layout); generator in scratchpad wrong_floor/gen.mjs.

## What passes
`node kit.mjs check wrong_floor`: solved in 19.7 s, no deaths, every player necessary. No gems yet, no NOTES.md, no shortcuts.

## What fails
Under 20 s; no gems; stone-safety: Earth standing right of the stone in the top corridor can push it into the left wall (unrecoverable).

## Next
Add a first phase (Earth starts downstairs; Fire has to come down through the plate's grating and fly him up), gems, shortcut scripts, NOTES, recovery.mjs.

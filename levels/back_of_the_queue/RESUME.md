# Back of the Queue: resume

## Design
Fire, Water and Earth share a tunnel one tile high where nobody can pass anybody; each home is a pit under a trapdoor that opens only while partners hold its plates (Fire's: one plate each side; Water's: Earth's heavy plate on its left; Earth's: Fire standing at home), and the only way to the back of the queue is to drop through a held trapdoor and climb round by the gallery and a chimney of one-way ledges. They start in the wrong order (Fire, Water, Earth from the left), so Water must fall through Fire's trapdoor to get behind, and Earth must drop into its own open home and climb out again to get behind Water.

## What passes
`node kit.mjs check back_of_the_queue`: no problems, solved in 25.5 s, no deaths, co-op tests pass.

## What fails
Nothing yet. Missing: gems (one per player), shortcut scripts, recovery.mjs, hints, par, NOTES, meta.json, novelty, build/catalog.

## Next
Gems via tools/gem-spots.mjs, then shortcut scripts (straddling a plate, Earth parked in Fire's pit, passing in the chimney/slope).

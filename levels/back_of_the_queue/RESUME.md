# Back of the Queue: resume

## Design
Fire, Water and Earth share a tunnel one tile high where nobody can pass anybody; each home is a pit under a trapdoor that opens only while partners hold its plates (Fire's: one plate each side; Water's: Earth's heavy plate on its left; Earth's: Fire standing at home), and the only way to the back of the queue is to drop through a held trapdoor and climb round by the gallery and a chimney of one-way ledges. They start in the wrong order (Fire, Water, Earth from the left), so Water must fall through Fire's trapdoor to get behind, and Earth must drop into its own open home and climb out again to get behind Water.

## What passes
`node kit.mjs check back_of_the_queue`: no problems. Solved in 31.1 s (par 65 s), 3/3 gems, no deaths, co-op tests pass, shortcut "Fire runs off his own plate into his open trapdoor" fails (the trapdoor shuts first).

## What fails
Nothing in check. Still missing: hints, NOTES.md, meta.json, recovery.mjs, novelty, review checklist, build/catalog.

## Next
meta.json + ideas key, novelty; NOTES; recovery.mjs (Earth goes home early; Water parks in Fire's bed and Earth goes home through the door she opens).

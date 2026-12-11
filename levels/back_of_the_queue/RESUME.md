# Back of the Queue: resume

## Design
Fire, Water and Earth share a tunnel one tile high where nobody can pass anybody; each home is a pit under a trapdoor that opens only while partners hold its plates, and the only way to the back of the queue is to drop through a held trapdoor and climb round by the gallery and chimney. They start in the wrong order, so Water must fall through Fire's trapdoor to get behind, and Earth must drop into its own open home and climb out again to get behind Water.

## What passes
Everything: `kit.mjs check` no problems (31.1 s, par 65 s, 3/3 gems, shortcut fails), `recovery.mjs` both traps win, `novelty.mjs` PASS (invented), `audit.mjs --fast` ok, build and catalog run.

## What fails
Nothing.

## Next
Finished. Optional: playtest feedback.

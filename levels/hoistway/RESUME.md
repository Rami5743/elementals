# Hoistway — resume notes (id: hoistway)

**Design (two sentences).** One rope with two 4-wide pans (X left, Y right, equal, range 13) is the
only way Earth and the boulder reach the upper floor, while Fire, Water and Air come back up an
updraft whose sealed base Earth can never enter (one-tile-high openings floored with belts Earth
cannot walk against); Earth's exit is a two-deep pit under a latching trapdoor that needs the
boulder on the X pan at the top *and* Earth on a heavy plate upstairs at once. With rope weights
A ½, F 1, W 1, E 2, crate 1, boulder 3 the stone must go up (A+C+F+W 3.5 > 3), come back down as
Earth's counterweight (S+F 4 > A+C+E 3.5) and go up again.

**What passes.** `node kit.mjs check hoistway`: No problems. Solved in 92.7 s, par 233 s, 4/4 gems,
every player needed. Generator: scratchpad `dumbwaiter-ae20/gen.mjs`; abstract search
`dumbwaiter-ae20/bfs2.mjs` + `sweep3.mjs` (8776 states, 0 dead, 4 rides minimum).

**What is left.** Shortcut scripts (Earth on Air's head into the updraft; Earth through the belt;
Earth + stone together; Fire + Water + crate against the stone), NOTES.md, meta.json ideas key in
tools/ideas.mjs, novelty check, tools/build.mjs and tools/catalog.mjs.

Order 361. Branch claude/levels-4p-b. Motor off.

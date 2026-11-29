# Hoistway — resume notes (id: hoistway)

**Design (two sentences).** One rope with two cages: X (left, 6 wide) and Y (right, carrying a
boulder of its own wedged against the wall, so it always weighs 3); the loose boulder and a crate
start upstairs beside X, Earth starts downstairs and can reach the boulder only by riding X up,
and the trapdoor over Earth's exit latches when the boulder is on X at the top while Earth stands
on the plate beside Y. Earth and the boulder can never ride together, so Earth rides up to the
boulder, down with it, steps off to send it up, and rides up the other side against it (6 rides).

**Status: finished.** `node kit.mjs check hoistway`: No problems — solved in 103.7 s (par 333 s),
4/4 gems, every player needed, five shortcut scripts all fail for the reason they were blocked.
`node tools/novelty.mjs hoistway`: PASS (invented), key `loader-and-load-take-turns` (added to
tools/ideas.mjs). NOTES.md written. tools/build.mjs and tools/catalog.mjs run.

**History.** v1 (stone and crate downstairs, cages flush with the floor) passed `check`, but a cage
that comes down on a boulder shoved into its empty shaft foot never gets it back (probed). v2 puts
each bottom stop in a pocket a step below the hall and keeps every object upstairs.

Generator and search: scratchpad `dumbwaiter-ae20/gen.mjs`, `bfs2.mjs`, `sweep8.mjs BBBBLL 0 3 X`
(2484 states, 0 dead, 6 rides minimum).

Order 361. Branch claude/levels-4p-b. Motor off.

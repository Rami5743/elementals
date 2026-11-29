# Hoistway — resume notes (id: hoistway)

**Design (two sentences).** One rope with two cages: X (left, 6 wide) and Y (right, carrying a
boulder of its own wedged against the wall, so it always weighs 3); the boulder and a crate start
upstairs beside X, Earth starts downstairs and can reach the boulder only by riding X up, and the
trapdoor over Earth's exit latches when the boulder is on X at the top while Earth stands on the
plate beside Y. Rope weights A 1/2, F 1, W 1, E 2, crate 1, boulder 3: Earth and the boulder can
never ride together, so Earth rides up to the boulder, rides down with it, steps off to send it
up again, and rides up the other side against it (6 rides).

**Why v2.** v1 (stone and crate downstairs, flush bottom stops) passed `check` but a pan comes down
onto whatever is under its bottom stop and stops there: a boulder or crate shoved into an empty
shaft foot could never be pulled out again (probed). In v2 each bottom stop is a pocket a step
below the lower hall, so objects can never leave a cage downstairs, and objects only move on the
upper X-side floor, which ends in a shaft or an inward belt on every side.

**Abstract search** (scratchpad dumbwaiter-ae20/bfs2.mjs + sweep8.mjs `BBBBLL 0 3 X`): 2484 states,
0 dead, 6 rides minimum, every player and the crate needed.

**Status.** level.json v2 validates. solution.mjs is still v1's and fails. **Next:** rewrite the
six-ride solution and the shortcuts for v2, then NOTES.md, ideas key, novelty, build, catalog.

Order 361. Branch claude/levels-4p-b. Motor off.

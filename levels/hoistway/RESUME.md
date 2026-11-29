# Hoistway — resume notes (id: hoistway)

**Design (two sentences).** One rope with two 4-wide pans (X left, Y right, equal, range 13) is the
only way Earth and the boulder reach the upper floor, while Fire, Water and Air come back up by an
updraft whose sealed base Earth can never enter (one-tile-high openings floored with belts Earth
cannot walk against); Earth's exit sits behind a latching door that needs the boulder on the X pan
at the top *and* Earth on a heavy plate beside Y at the same time. Rope weights A ½, F 1, W 1, E 2,
crate 1, boulder 3 make it a weighing puzzle: Earth + stone (5) outweigh everything, F+W+crate (3)
only balances the stone, so the stone goes up (A+C+F+W 3.5 > 3), comes back down as Earth's
counterweight (S+F 4 > A+C+E 3.5), and goes up again.

**Abstract search** (scratchpad, BFS over who/what is on which floor or pan): 8776 states, 0 dead,
shortest solve 4 rides / 24 moves; removing Air, Fire, Water or the crate makes it unsolvable.

**Layout plan** (40x22): top floor row 6 (hall rows 1-5), bottom floor row 19 (hall rows 15-18).
X shaft cols 1-4 (pan starts top, y=6), Y shaft cols 27-30 (pan starts bottom, y=19).
Fan column cols 18-19, walls cols 17 and 20 rows 2-16, windows row 1, base "table" rows 15-17 with
belt openings at (17,16)/(20,16), passage under it at row 18. Top: L floor 5-16, R floor 21-26,
R2 floor 31-38 with Earth's heavy plate (31), latch door (36), Earth's exit (38). Heavy plate over
X's top stop (1-4, row 5). Stone bottom-left, crate bottom-right.

**Status.** level.json validates (generator: scratchpad dumbwaiter-ae20/gen.mjs). solution.mjs is still the scaffold. **Next:** probes of
the belt filter and the column windows, then solution.mjs.

Order 361. Branch claude/levels-4p-b. Motor off.

# Dumbwaiter — resume notes

**Design (two sentences).** A two-pan rope (pulley) is the only way up a tower, everyone can always
drop back down for free, and the vault at the top opens only while the boulder sits on a heavy plate
up there — so getting four players *and* the stone to the top is a weighing puzzle in the style of
Lewis Carroll's "captive queen" (rope weights: Air 1/2, Fire 1, Water 1, Earth 2, crate 1, boulder 3;
the heavier pan goes down, equal pans do not move). Somebody has to go down to bring somebody up,
and the stone that must end at the top can only be lifted by more than three going down at once.

**Status.** Design only (milestone 1). No level.json yet.

**Next.** Abstract BFS over (who/what is on which floor/pan) to pick start positions, pan widths and
the free routes so the shortest solve has 8+ dependent rides, no dead state, and a counter-intuitive
step (someone stepping OFF the bottom pan sends the top one down). Then generator in scratchpad,
level.json, solution.mjs.

Order 361. Branch claude/levels-4p-b. Motor off.

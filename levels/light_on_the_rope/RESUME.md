# Light on the Rope — resume notes

## Design
Water + Air, motor off. A rope and a plank that look alike weigh Air differently (½ on the rope, 1 on
the plank, as much as Water or the crate), so the crate lifts Air on the rope but only ties with her on
the plank, and only Air riding the rope up sends the crate down to the plank room, where crate + Air
lift Water to the freeze pad for Air's last crossing.

Draft plan (before JSON): hall in the middle, gallery above (turbine, Water's gate latch), basement
below (plank, pad, lake, exits). 1 crate onto the rope's hall pan; 2 Air rides the other pan up as the
crate sinks to the basement; 3 Air spins the turbine (latches Water's gate); 4-5 both drop to the
basement; 6 crate pushed off the rope pan onto the plank; 7 Water on the near pan, 8 Air on the far pan
with the crate: Water rises to the pad, the lake freezes; 9 Air steps off (plank levels, thaw starts)
and crosses; 10 Water home through her gate. Wrong plans: Water rides the rope against the crate (tie);
Air rides the plank against the crate (tie).

## Passes
level.json validates (generator: scratchpad light_on_the_rope/gen.mjs, copy kept in this file's history).
Layout now: hall row 9; plank x10-13 (left pan lifts Water 5 to her alcove + pad; right pan sinks 5 to
a pit); hoist x16 (plate column) returns crate/players from the deep area; rope Ra x17 (hall -> deep,
range 10, ratio 2, Rb weight 1) with a brake door under Ra opened by plates on Rb's path; Rb x20 via a
1-high tunnel, rises 5 to Air's ledge; pool on the ledge frozen by the pad in Water's exit.

## Fails
No solution.mjs yet.

## Next
Write solution.mjs (plain scripts), check that pans stop on the doors and the rope brake holds.

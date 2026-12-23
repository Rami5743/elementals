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
The core runs end to end: check solves it in 6.6 s (Water gem left). Plank: left pan held from below by
shut doors in its own row (seesaw pans pass through doors and rock, only riders collide), lock A (plates
on the left pan) + lock B (Air's turbines on the right pan) are doors in the right pan's rows; a door shuts
under Water at the top so she can only go home; rope hook brake = door in the hook's row, opened by plates
on the seat's path. Seat approached from a tunnel one tile above it (the hook settles 1 px and lifts the
seat 1 px, a lip nobody can walk over).

## Fails
Too short: 6.6 s, needs 20+ (aim 30). Water gem at 3,7 not collected by the script.

## Next
Add a real phase before the plank (idea: crate starts at the bottom of the hook's well; both players stack
on the seat to haul it up, since Air alone is half and Water alone ties).

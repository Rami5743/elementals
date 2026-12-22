# Wrong Floor: design (written before any JSON)

**Core:** the stone only rises on the rope if Earth rides the counterweight pan DOWN, and only Earth
can push it off at the top, so Earth is always on the wrong floor: a brake has to hold the stone up
there while Fire flies him back up the lava flue.

Four players, motor off. Group: fire, water, earth, air.

## Machines
- **The rope** (pulley, speed 3): a 3-wide **pan** (counterweight side) whose top stop is a pit two
  tiles below the upper hall, and a 1-wide **cage** whose bottom stop is a grating in the lower hall
  and whose top stop is the floor of a one-tile **tunnel** under the upper hall. The cage weighs 1/2
  of its own, so an empty rope always sends the cage down. On a rope Air pulls 1/2, Fire and Water 1,
  Earth 2, the stone 3. Cage + stone = 3.5.
- **The brake**: a 1x1 door across the cage's top stop, shut unless **Air's turbine** (upper hall)
  is spinning. Platforms pass doors, their loads do not: shut, it stops the stone a tile short of the
  top; shut after the stone is up, it catches the stone when the cage sinks away.
- **Fire's flue**: a 2.7 gale up a one-wide shaft whose foot is lava under a roof two tiles high.
  Only Fire can stand in it, with one rider on his head: Fire is the only way back up, and Earth's
  only way up at all. A tall parapet at the top keeps anyone from walking into it.
- **P**: Earth's heavy plate at the far end of the tunnel. **G**: the gate to Earth's home (upper
  hall), on a grating over a manhole, so nobody can hold it with their head.
- Homes: Fire, Air, Earth (behind G) upstairs; Water downstairs.

## Roles
- Earth: the only one who can load and unload the stone, and the heavy half of the counterweight.
- Fire: weight on the pan, and Earth's only ride back up (lava flue).
- Water: the third weight. E+F = 3 < 3.5 and E+F+Air = 3.5 only ties; E+F+W = 4 lifts.
- Air: the brake (turbine) has to be opened from upstairs while the stone passes, so Air stays up.

## Forced order (10 dependent steps, four map states)
1. Earth AND Fire ride the pan down together (if Earth goes alone and loads, nobody can come down
   for him: Fire alone (1) cannot outweigh the loaded cage (3.5)).
2. They step off: the empty cage comes back down.
3. Earth pushes the stone onto the cage (stone loaded).
4. Fire carries Earth up the flue.
5. Earth, Fire and Water drop into the pan pit; the cage rises until the stone meets the shut brake.
6. Air spins the turbine: the brake opens and the stone reaches the tunnel (stone up).
7. The brake shuts; the riders step off; the cage sinks away and the stone stays on the brake.
8. Fire carries Earth up the flue again.
9. Earth drops into the tunnel behind the stone and pushes it onto P (G open).
10. Everyone home.

## Twist / counter-intuitive
Earth has to go down to lift the stone up, and the moment it arrives he is downstairs. Riding down
with the stone sent up looks like the end; it is the middle.

## Wrong plans
- Earth goes down alone, loads the stone, and is stranded (unload it, fetch Fire, reload).
- E+F+Air on the pan: an exact tie, nothing moves (Air is half a body on a rope; Water is needed).
- Riders step off before the brake shuts: the stone rides back down.
- Earth holds P himself: G opens but he can never be home; the gate cannot be held by a head.

## Shortcuts to prove blocked
- Earth stands on P; a partner holds G with their head (manhole posts them down).
- Lift without Earth (F+W+Air = 2.5).
- Earth rides the cage up (2.5 vs at most 2.5 upstairs: tie).
- Earth climbs back without Fire (boost up the pan shaft: 12 tiles).

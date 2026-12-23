# Split Shaft (`split_shaft`), Fire + Air

**Introduces:** a door across a loop lift's shaft that, while it is shut, turns one lift into two:
from below the lift carries you up until your head meets the door and waits there; from above it sets
you down on the door's top and, on its next way up, collects whoever stands on the door and takes them
to the top. Only the empty platform ever crosses the shut door (idea `shut-door-splits-the-loop-lift`,
coined for this level, built on `door-in-the-shaft-sieves-the-lift`).

Two players, motor challenge **off**: nothing is timed. The lift loops for ever and waits under the
door for as long as its rider stays aboard; the door is held for as long as somebody holds it; the
only jumps are a one-tile hop onto the lift and Air's jump for her gem. Every mistake is undone by
riding again (`recovery.mjs`).

Solved in 39.2 s; par 80 s (twice the solution, rounded up to the next 5 s).

## The map

- **The hall** (floor row 19): both start here. The lift's bottom stop is a one-tile step in the
  middle of it (x 19), so nobody can be caught under it.
- **The shaft** (x 19, one tile wide) runs from the hall to the **gallery** (floor row 5). A loop
  lift (speed 4, pause 45) rides it for ever.
- **The door** crosses the shaft at row 11. It opens while **Air's turbine** or **Fire's post** is on.
- **Room B**, under the door (floor row 13, east): opens off the shaft where a rider stops with their
  head under the shut door. Holds the **torch** (x 22, opens the gallery gate for good), **Air's
  turbine** (x 24, on only while she touches it) and a **chute** (x 26) down to the hall.
- **Room A**, above the door (floor row 11, west): opens off the shaft where a rider is set down on
  the door's top. Holds **Fire's post**, a plate over a single tile of lava (x 14), and Fire's gem.
  Its mouth has a **hatch** wired inverted to the same two keys: shut whenever the door is open.
- **The gallery**: the exits, behind a **gate** that only the torch opens.
- Sign: *Shut, the door stops the lift: under it going up, on it going down.*

## The intended solution

1. Air jumps for her gem in the hall and waits out of the way.
2. **Fire rides up while the door is still shut.** The lift stops with his head under the door, beside
   room B. He walks in and lights the torch (the gallery gate opens for good), and drops down the
   chute to the hall.
3. Air rides up the same way, stops under the door, walks into B and **holds her turbine**: the door
   opens (and room A's hatch shuts).
4. Fire rides up through the open door, past B and past A's shut hatch, to the gallery.
5. **Air lets go** and drops down her chute. The door shuts.
6. **Fire rides back down.** The lift sets him down on the shut door and goes on without him: he
   walks into room A (the hatch is open while the door is shut), takes his gem and stands in his lava
   on the post. The door opens again.
7. Air rides up from the hall through the open door to the gallery.
8. **Fire steps off the post**: the door shuts. He waits in A until the lift is below the door, then
   stands on the door. The empty lift comes up through the door under him and carries him to the
   gallery.
9. Both walk through the open gate to their exits.

## Why each player is needed

- **Air** is the only one who can open the door from below: the turbine answers only to her. Without
  her nobody gets past the door at all, and so nobody reaches room A or the gallery.
- **Fire** is the only one who can open it from above: his post is a plate over lava, which only he
  can stand in. Without him Air can never get past the door herself, because her own key is a
  turbine she has to keep touching, in a room beside the shaft, so she cannot be on the lift at the
  same time. Fire is also the only one who can light the torch that opens the gallery gate.
- `check` confirms that neither of them waiting in their door lets the other finish.

## The insight

A shut door is not a wall to the lift; it is a stop. Going up, it stops you under it; coming down,
it lands you on top of it; and standing on top of it, the empty lift picks you up. So the room above
the door cannot be reached from below at all: Fire has to go *past* it, to the top, while Air holds
it open, and then ride back down after she has let it shut. Each of them keeps the door open for the
other, from their own side, and each has to let go of it again so that the split comes back, Air so
that Fire can be set down on the door, Fire so that the door he stands on can carry him home.

In one sentence: *to get above the door, ride past it and come back down onto it.*

## Steps that depend on each other

The torch before the turbine (B is passed, not stopped at, while the door is open); the turbine before
Fire's ride up; the ride up before the ride down; letting go of the turbine before the ride down (an
open door lets him fall straight through to the hall); the post before Air's ride; letting go of the
post before Fire's own ride; and Fire stepping onto the door only once the lift is below it (coming
down, it would rest on his head). The map is in four states: door shut with nobody in A; door held
from below; door shut with Fire in A; door held from above.

## Likely failures and how players recover

- **Air holds the door before the torch is lit.** Fire rides straight past B (the lift does not stop
  while the door is open) and finds the gate shut. He rides back down while Air still holds the door
  and arrives in the hall; she lets go and drops down her chute; he rides up again with the door shut
  and stops at B. About 20 s lost (`recovery.mjs`, case 1).
- **Fire waits in the gallery for Air to come up.** She cannot: her turbine keeps the door open only
  while she is touching it in room B. The way on is for her to let go and for him to ride back down.
- **Air lets go while Fire is still below the door.** The lift stops with Fire's head under the shut
  door and waits; she takes hold again and it goes on (case 2).
- **Fire rides down while the door is still open.** He goes straight through to the hall; Air holds,
  he rides up again.
- **Fire steps off his post while Air is still riding.** The door shuts over her and the lift waits
  under it; he steps back on and she rides on (case 3).
- **Fire stands on the door while the lift is coming down.** It rests on his head and waits; he steps
  back into A and stands on the door again once it has gone below.
- **Fire rides up first, before Air has done anything.** That is the right first move: it is how he
  reaches the torch.

Lava is the one thing that kills here: a single tile in room A, which only someone set down on the door
from above can reach. Air never has a reason to be there.

## Shortcuts that were closed

- **Stepping off the rising lift into room A** instead of riding to the top and back down: the hatch
  over A's mouth is shut whenever the door is open, which is the only time a rider passes it going up
  (shortcut script *Fire steps off into room A from the rising lift*). A tighter variant exists:
  if Air lets go on one particular tick (about a quarter of a second before Fire reaches the door), the
  door closes under him as he crosses it and he is left standing on it. Measured with a sweep of
  release times two pixels of lift travel apart: one of sixty-one works. That is frame timing, not a plan, and it still needs both
  keys and both players for everything after it.
- **Air opening the door for herself**: the turbine holds the door only while she touches it (no
  run-down), and it stands three tiles from the shaft, so by the time she reaches the lift the door is
  shut again (shortcut script *Air holds the door for herself and runs for the lift*).
- **Climbing past the door**: the shaft is one tile wide with rock on both sides, and room B's floor is
  six tiles above the hall: a boost could at best reach B, which the lift reaches anyway. Room A and
  the gallery are above the door itself.
- **Riding together**: the lift is one tile wide. A stack (one on the other's head) is stopped by the
  shut door like anyone else, and still needs a key held to go further, and both keys are off the lift.
- `check`'s **? notes**: the **gate** is opened by the torch, which never goes out, so holding it skips
  nothing. The **hatch** can rest on a head, but only on Fire's, standing in A's mouth, and holding it
  open while the door is open lets nobody anywhere: the only one who needs A is the one propping it.
- `check` raises no "can jump over door" warning: the door fills the shaft, which is rock on both sides
  up to the gallery.

## Length

39.2 s, so no length note is owed; but the level was designed for a phase beyond the core. The core
(Air holds the door for Fire, Fire rides down onto it and holds it for Air, the door collects him) was
the first build (51 s with a slower lift, most of it waiting). The torch in room B is the added phase,
and it is an ordering constraint rather than an errand: B is passed, not stopped at, while the door is
open, so the torch has to be lit before Air takes hold, the opposite of the order the turbine invites.
The lift was then made faster (speed 4, pause 45) so that the time is spent on the puzzle, not on
waiting for the platform.

## Kinship

- **Campaign:** *Dumbwaiter* (a lift carries a boulder past a ledge and the ledge keeps it) is the
  nearest: there a one-way ledge takes the load off a passing lift. Here the "ledge" is a door that can
  be opened, it also stops riders from below, and the half of the shaft above it becomes a lift of its
  own that collects whoever stands on the door. Nobody in Dumbwaiter has to go past a place to reach it.
- **This repo:** *Sieve* (3 players) built on the same door-in-the-shaft behaviour, about where a stone
  can be set down. *Ice Lid* (2 players) holds a rider under ice blocks in a lift shaft; there the rider
  waits under each block for Fire to melt it from beside. Neither uses the door's top as a boarding
  point for the empty lift, nor puts the two keys on the door's two sides.
- `novelty.mjs`: PASS (invented). Its core-tag warnings (Hard Hat, Backstop, Doorstop share the words
  *lift*, *down*, *shut*, *door*) are about vocabulary: none of them is about a door that splits a lift.

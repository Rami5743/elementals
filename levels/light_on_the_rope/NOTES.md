# Light on the Rope

**Introduces:** three balances, one crate, two players, and one rule they disagree on: on a rope Air
pulls with half a body, on the plank with a whole one. Each balance has exactly one loading that lifts
its load, so the crate, Water and Air take turns as the load, in the one order that works.

Water + Air, motor off. Solution 21.1 s, par 45 s.

## The intended solution

The map is two halls joined by a gap above a one-tile step (players hop it; the crate cannot climb
it). Water's hall has the **winch seat** and the **left pan** of the plank; Air's hall has the
**winch hook** (the crate sits on it at the bottom of a pit) and the **right pan**. Below the plank a
pit leads west into a one-tile tunnel over a pool to the **long rope's hook**, and up through a
passage to the long rope's **seat**, which rises to Air's door.

1. **The winch.** Air hops through the gap to Water's side. Water alone on the winch seat does
   nothing: on a rope she weighs exactly what the crate weighs. Air alone does nothing: half a body.
   Both of them together (one and a half) sink the seat two tiles and raise the crate to Air's
   floor.
2. **Water holds the winch.** Air jumps out and goes back to her side. Water stays on the seat: she
   ties with the crate, so it stays up. If she steps off now, the crate sinks back into its pit.
3. **Loading the plank.** Air hops over the crate and pushes it west onto the right pan, up to the
   step. She is now on the pan beside it. Water steps off the winch and onto the left pan.
4. **The plank tips.** On the plank everybody weighs one: Water against Air alone ties, Water
   against the crate alone ties. Air *and* the crate outweigh her, so the right pan sinks into the
   pit and Water rides six tiles up the left shaft. The freeze pads hang at the top of her ride: the
   tunnel's pool turns to ice the moment she arrives. A door shuts under her there, so she can only
   go on into her alcove, which is her home.
5. **The crate crosses the ice.** At the bottom Air pushes the crate west off the pan, through the
   tunnel and over the frozen pool onto the long rope's hook at the far end. (On open water it would
   float, and nothing can push a float there.)
6. **The rope.** Air walks back east, jumps up into the passage, follows it east and drops onto the
   long rope's seat. Sitting there releases the brake under the hook. Now the crate outweighs her
   half: it sinks down its well and Air rides five tiles up to her door.

## Why each player is needed

- **Water** is the second body on the winch and the only one who can hold it alone (she ties with the
  crate; Air would let it fall). She is the plank's passenger, because only her presence at the top
  of the ride works the freeze pads, and the crate cannot reach the hook across open water.
- **Air** is the plank's makeweight beside the crate: there she weighs a whole body, as Water does.
  She is also the only rider the long rope can lift with the crate: on a rope she is half, so the
  crate outweighs her. Water on that seat would tie with the crate and never rise. Lock B (one
  turbine filling the right shaft) also means the right pan only sinks with Air aboard.

Swap them in your head and nothing works. Water cannot be lifted by the rope with the crate. Air at
the top of the plank freezes nothing, and she would need Water and the crate as her counterweight,
which no step allows.

## The insight

The same body has a different weight on different machines. The move that looks easiest (the crate
lifts Air on the rope, so do that first) has to come last. The plank needs Air as a whole body before
the rope can use her as half of one, and the plank is also what carries the crate down to the rope's
floor and freezes the way across. The three weights take turns as the load: crate (lifted by Water
and Air), then Water (lifted by Air and the crate), then Air (lifted by the crate alone).

## Likely failures and how players recover

- **"Water's heavy, she can haul the crate."** She ties; nothing moves. Air joins her.
- **Water steps off the winch too soon.** The crate sinks back into its pit. They haul it again
  (recovery.mjs case 1).
- **Air lands on the raised crate.** Crate plus Air outweighs Water, so the hook dips and the crate
  sits a few pixels below the floor, where it cannot be pushed. Water steps off the seat, the crate
  sinks back, and they haul again (case 2).
- **"The crate lifts Air: use the rope first."** The crate can't reach the long rope's hook yet. It
  only gets down to the pit on the plank, by lifting Water. Air sitting on the long seat with an empty
  hook stays where she is. She climbs back into the passage (its last two tiles are two high for
  that) and down into the pit (case 3).
- **The plank without the crate, or with the crate and nobody on the left.** It ties, or lock A holds
  the right pan. Nothing is lost.
- **Air climbs into the passage before unloading the crate.** The pan stays down under the crate. She
  drops back down the passage mouth into the pit and pushes (case 4).
- Nobody can drown. Air only ever reaches the pool after Water has frozen it: the pit is reached only
  by the plank's tip, which takes Water to the pads. Water's own route never touches anything lethal.

`node levels/light_on_the_rope/recovery.mjs` plays all four cases, and each one still wins.

## Shortcuts that were closed

All five are scripts in `shortcuts` in solution.mjs, and `check` reports each one failing:

- **Water hauls the winch alone**: she ties with the crate.
- **Air hauls the winch alone**: half a body.
- **The plank without the crate**: Air against Water ties.
- **Water climbs to her door from Air's head** on the left pan: her feet reach row 5.4, and the door's
  floor is row 3. The left pan cannot sink under a stack (shut doors in its own row hold whoever rides
  it), and the crate can never get onto it, because the step between the pans stops it. So the
  three-high stack that would reach does not exist.
- **Air rides the plank down with the crate and nobody on the left pan**: lock A (plates in the left
  shaft) holds the right pan's riders.

Closed by geometry and noted here:

- **Water rides down with the crate while Air goes up** (Air on the left pan): lock B needs Air in the
  right shaft, so the pan does not move. Standing on the step, Air touches that turbine, but from there
  she is not on the left pan, so lock A stays shut.
- **Air jumps to her door without the rope.** From the seat's bottom her apex is 1.25 tiles short. The
  passage is one tile high wherever it could give her a jump, so nobody can stand on anyone there.
- **Air glides over the open pool.** The tunnel over it is one tile high, so she can't jump in it.
  (The pool is ice before she gets there anyway.)
- **The `?` notes** on lock A and on the long rope's brake. Lock A could only rest on a head inside the
  right shaft, and the brake only on one inside the hook's well. Both places are reachable only after
  the machine has already moved past the door, so holding either one skips nothing.

## Length

The level runs 21.1 s, under the 30 s target. The further phase I tried was Water riding back down
after freezing the tunnel (released only when Air unloaded the plank), with her door back in her
hall. It was not real puzzle: her door became reachable without any help from Air, and `check`
rejected the level because Water could finish alone. I also tried making the long rope's hook start
at the bottom of its well, so Air would first have to sit on the seat to raise it. Air's ledge then
had no way in, and the step added only a ride, not a decision. The ropes run at speed 1 rather than
1.5 so the haul and the last ride can be watched. That is the only time added that is not puzzle.

## Kinship with the campaign

None of the two-player campaign levels is built on a rope or a plank. The nearest by mechanism are three-player
ones. In **Ballast** (l38), Fire and Air together are only just as heavy as Earth. In **Floodgate**
(l19), a seesaw only works in pairs. Both are about adding up weights on one machine. Here the point
is that the machines disagree: the same Air is half a body on the rope and a whole one on the plank,
and the order of the three lifts comes out of that difference. Among two-player campaign levels the
crate's career is closest to **Box Relay** (l05), a crate whose job moves. Here the crate is the load
first, then the makeweight, then the counterweight.

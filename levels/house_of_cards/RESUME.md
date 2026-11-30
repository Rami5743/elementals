# house_of_cards — resume notes

**Design in two sentences.** Air glides exactly the same whatever it carries (measured: alone, with
Earth, with three partners stacked on its head), and any rider can step or jump off in flight but
takes everyone above them along, so a stack is a deck dealt from the top: the order the party climbs
onto Air on the launch is the order they get off in the air. One flight has to drop Earth (on top!) on
a heavy plate that opens the door ahead, then Water on a freeze pad that ices the landing pool, and
carry Fire to the landing, because Earth's plate also stops the only lift back up to the launch.

## Design (paper, before JSON)

- **Core** `flying-stack-dealt-from-the-top` (invented key). Ideas: that + `glide-passenger`... (TBD
  at novelty step; keep the invented key first).
- Launch: high plateau on the left, a one-tile step at its back (Earth cannot climb a three-high
  stack from the floor: it needs 2.75 tiles and jumps 2.38).
- Flight path left to right: P1 (high perch, heavy plate, Earth's gem) -> D1 (door at the foot of a
  wall from the ceiling, opened while P1 is held) -> P2 (perch with freeze pad, Water's gem) ->
  landing shelf whose only floor in reach is a water pool (iced by P2) -> ice wall (Fire, the one
  element barrier) -> drop to the exit hall, lever there opens G (pit -> exit hall).
- Pit below everything: safe floor; loop lift L0 back up to the launch, wired INVERTED to P1, so
  while Earth holds D1 open nobody returns to the launch: everyone who must pass D1 must be in
  Earth's flight. Every failure lands in the pit and costs a climb, never the level.
- Forced stack: Air, Fire, Water, Earth (bottom to top). Counter-intuitive: the heaviest on top,
  and it has to climb last, from the step.
- Precision (motor ON): the two dismounts, Earth onto P1 and Water onto P2.
- Wrong plans: Earth at the bottom (cannot get off without taking everybody); ferry one at a time
  (L0 is dead while Earth holds D1; D1 shuts when Earth lets go).

## Status

- Passes: nothing yet. Next: generator in scratchpad house_of_cards/gen.mjs, probe the flight.

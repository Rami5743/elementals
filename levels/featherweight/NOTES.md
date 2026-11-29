# Featherweight

**Introduces:** a trapdoor on a rope, held by the party. The only floor over each gap is one
platform of a pulley, and its partner platform lies flush in the floor of one bank. The trapdoor
holds a walker exactly while whoever stands on the partner, plus its ballast, weighs at least as
much as the walker plus the trapdoor. Which bank the partner is on decides who holds it. With the
partner behind you, it is the people you are leaving. With the partner ahead of you, it is the
people already across.

Water + Earth + Air, motor challenge **off**: nothing is timed, nothing needs a jump over two tiles,
and a wrong order costs a ride down into a pit and a walk back.

## The map

- **Home** (x1–12, floor row 12). The three exits wait in a nook on the west wall behind the
  **exit door** (x4). That door latches open only from the heavy **scale** on the far side. **Platform 1** (x6–8) lies
  flush in the floor: it is the partner of the first trapdoor. A one-way ladder (x11–12) comes up
  from tunnel 1.
- **Rope 1**: a one-tile-high corridor (x13–18) whose floor at x15–16 is **trapdoor 1**. Nobody
  can jump in a one-tile corridor, so the trapdoor is the only way over.
- **The middle room** (x19–25), with the ladder up from tunnel 2 (x22–23) and Water's gem.
- **Rope 2**: the same corridor again (x26–32), **trapdoor 2** at x29–30.
- **The far room** (x33–38). The **scale** (x33, heavy, latches the exit door) is at the corridor
  mouth, with Earth's gem above it. **Platform 2** (x34–36), the partner of the second trapdoor,
  lies flush in this floor, on the far side.
- **The ropes.** Each trapdoor weighs ½ of its own and each partner platform 1 (`weights: [0.5, 1]`),
  so an empty rope always holds. On a rope Air weighs ½, Water 1, Earth 2. Too heavy a walker rides
  the trapdoor four tiles down into a shaft. The shaft opens at the bottom into a tunnel back to the
  bank it came from, up a one-way ladder. Once the walker steps off, the rope comes back by itself.

## The intended solution

The numbers are walker + trapdoor against partner + ballast; every crossing is an exact balance.

1. **Rope 1 out (partner behind: heaviest first).** Air and Water stand on platform 1. Earth walks
   over trapdoor 1: 2 + ½ against 1 + ½ + 1. Then Water steps off and walks over, 1 + ½ against
   ½ + 1. Then Air walks over, held by the ballast alone: ½ + ½ against 1. Air takes its gem on the
   way, Water takes its gem in the middle room.
2. **Rope 2 out (partner ahead: lightest first).** Air goes first and alone (½ + ½ against the bare
   ballast 1) and stands on platform 2. Water follows (1 + ½ against ½ + 1) and stands on it too.
   Earth comes last (2 + ½ against ½ + 1 + 1), takes its gem and steps onto the scale. The exit door
   at home latches open.
3. **Rope 2 back (partner behind again: heaviest first).** Earth, who arrived last, leaves first,
   held by Air and Water still on platform 2. Then Water, then Air on the bare ballast.
4. **Rope 1 back (partner ahead again: lightest first).** Air first onto platform 1, Water second,
   Earth last. Everyone walks into the nook: Air and Water to the far exits, Earth to the nearest.

## Why each player is needed

- **Earth** is the only weight the scale reads, so without Earth the exit door never opens. It is
  also the load every plan is built around: it is never anyone's counterweight, because it always
  crosses either first or last.
- **Water** is the whole unit of counterweight. Without it Earth can never cross. On rope 1 Earth
  first needs 2.5 behind it, and Air + ballast is 1.5. On rope 2 Earth last needs 2.5 ahead of it,
  and Air + ballast is again 1.5.
- **Air** is the half. It is the only player light enough for the bare ballast, so it must be last
  over a rope whose partner is behind and first over a rope whose partner is ahead. Its half is
  also exactly what Earth's crossing lacks with only Water and the ballast (2 against 2.5).

## The insight

A trapdoor on a rope is held by the people on the far end of the rope, not by the walker's
friends in general. Who those people are depends on which bank the partner platform lies on, and
it changes with every crossing. So "who holds it now?" (the sign) has a different answer on each
rope and each way. The order is the puzzle. It flips four times, and it can't be read off the map:
the two corridors look identical, and only the partner's position tells them apart. Under it all
is the rope's arithmetic: Air counts half. Without the half, Water and the ballast would hold Earth
and Air would be no more special than Water.

## Likely failures and how players recover

- **Light ones scout ahead over rope 1.** It is the natural plan: Earth stands on platform 1 while
  Air and Water cross. Then Earth is left with only the ballast behind it and rides trapdoor 1 into
  the pit. Recovery: Earth walks back up tunnel 1 and stands on platform 1, and the other two come
  back over, which is always possible. About 15 seconds lost.
- **Heaviest first over rope 2, because it worked on rope 1.** Earth walks onto trapdoor 2 with only
  the bare ballast ahead and drops. Recovery: back up tunnel 2 into the middle room.
- **Air and the ballast for Earth on rope 2.** It is the pair that would hold Earth on a plank,
  where Air counts as much as Water, and it fails here by half a unit. Earth drops, walks back, and
  Water goes over first.
- **Water first over rope 2.** Water drops (1.5 against 1). Same walk back.
- **Nothing is lost for good.** Water and Air together can always cross either rope either way:
  Air is always held by the bare ballast, and Water by Air plus the ballast. So the pair can always
  reach whichever platform Earth needs. There are no objects to lose and no timers.

## Shortcuts that were closed

- **Jumping or gliding over a trapdoor.** Both corridors are one tile high, so nobody can jump in
  them, and the trapdoors are two tiles wide.
- **Holding a trapdoor up from below.** The shaft under a trapdoor has no floor within reach of its
  up position. Its bottom is one tile below the tunnel floor, so somebody standing there only stops
  the trapdoor 14 px short of the bottom. The walker still falls, and steps off onto the tunnel.
- **Climbing out of the shaft onto the far bank.** From the bottom it is four tiles to the corridor
  floor, under the corridor roof. Only Air, jumping off a partner's head, gets its feet that high,
  and Air may always cross anyway. Nobody can climb out on Air's head.
- **Riding a partner platform.** When a trapdoor drops, its partner rises four tiles into an empty
  room. Nothing is up there.
- **Stacks on the scale.** It is a heavy plate, and a stack is not heavy, so only Earth opens the door.
- Proved in `solution.mjs`, all failing as expected: *Earth holds rope 1 while Air and Water scout
  ahead* (Earth ends in pit 1), *heaviest first over rope 2* and *Air and the ballast hold rope 2
  for Earth* (Earth ends in pit 2), *Water and Air go round without Earth* (the exit door stays
  shut).

## Kinship with the campaign

The nearest campaign level is **Ballast** ("Fire and Air together are only just as heavy"), which
also turns on bodies adding up against Earth. **Ferryman** shares the idea that a lock counts who
is already on the far bank. Here there is no vehicle and no switch: the bridge itself is the scale,
and the walkers are its weights. The order flips with the side the partner platform is on. In this
repo the rope levels (*Fractional Recall*, *Weight of Two*, *Handbrake*) all use the pulley as a
lift or a comparator; none makes the platform the floor of a crossing.

I first tried to set a seesaw against the rope, to show that a plank counts Air as a whole body.
That was dropped because a plank is 12 px thick: rock under a pan leaves a 20 px gap, so a plank
can never be a flush, one-sided trapdoor.

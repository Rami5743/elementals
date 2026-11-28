# Porter

**Introduces:** without Earth, the stone only goes uphill on Air's head, and Air can only take it by
being the brake: a rolling stone stops over Air's shoulder and leaves with Air's next jump, while the
same stone stopped by Fire stays exactly where it stopped.

Fire + Air, motor challenge on (one timed run). The idea key is new: `brake-is-the-pickup`.

## The intended solution

1. The stone starts parked on the slope against a one-tile stop door. Air steps off the hall onto the
   ledge over the pocket at the foot of the slope, drops through it (Down) and lands on the pocket's
   turbine. The stop door opens, the stone rolls down and comes to rest on Air's shoulder; Air jumps
   up out of the pocket and the stone goes with it.
2. Air carries the stone up the slope to the wall at the top. The wall shoves the stone squarely onto
   Air's head.
3. Fire follows and stands on the slope just above the stop door, under the heavy plate that hangs in
   the cell uphill of it.
4. Air walks back down. The lintel over the slope lets Air pass and catches the stone, which drops
   behind Air onto the slope. Air jumps clear over Fire straight away; the stone rolls down, stops
   against Fire and sits in the plate's cell. The plate starts the fan in the hall.
5. Air rides the fan up to the loft (it only lifts Air) and presses the button there: the stair gate
   opens for 8 seconds.
6. Against the clock: Air drops through the hole at the loft's left end, steps off the hall into the
   pocket again and lands on the turbine. Fire hops back uphill over the stone. The stone rolls down
   through the open stop door onto Air's shoulder, Air jumps out with it and runs through the stair
   gate before it shuts.
7. Air climbs the three 3-tile steps with the stone on its head (Fire cannot climb them at all) and
   walks under the low roof at the top: the roof scrapes the stone off onto the scale, which opens the
   hatch in the hall floor.
8. Air takes the chute down into the exit hall; Fire drops through the hatch, fetches its gem at the far
   end and both walk into their doors.

## Why each player is needed

- **Air** is the only one who can move the stone uphill, the only one the fan lifts, the only one who
  can work the pocket's turbine, and the only one who climbs 3-tile steps.
- **Fire** is the only body that stops the stone without taking it. The fan runs only while the stone
  sits in the plate's cell, and that cell is where the stone rests when somebody stands just below
  it. If Air stands there, the stone rests on Air's shoulder and the first jump takes it away again,
  so Air can never hold the fan on and ride it. Fire's job is to be the brake, and then to step out
  of the stone's way at the right moment.

## The insight

Fire and Air standing in the same place on the slope do opposite things to the stone: Fire parks it,
Air picks it up. Once that is seen, the rest is order. The stone has to be carried *up* only so that it
can roll back *down* to Fire, and the button in the loft has to be pressed *before* Air takes the
stone, because taking it stops the fan that is the only way to the button.

## Likely failures and how players recover

- **Air takes the stone and heads for the stairs.** The gate is shut. Recovery: carry it back up to
  the wall and down under the lintel to Fire again (one loop of the opening).
- **Air brakes the stone itself on the plate.** The fan starts, but Air cannot leave without the stone
  following (walking) or coming along (jumping). Recovery: let Fire take the brake.
- **Fire is not on the slope when Air drops the stone.** It rolls past the plate and parks against the
  stop door again. Recovery: Air takes it from the pocket and tries again.
- **Fire hops off before Air is in the pocket.** The stone parks against the stop door, which opens
  as soon as Air lands on the turbine, so nothing is lost but a second.
- **Too slow on the timed run.** The gate shuts with Air and the stone outside. Recovery: back up to the
  wall, down to Fire, up the fan, press again. Expensive, never fatal.
- **Fire falls into the pocket.** The one-way ledge over it is low enough for Fire to jump onto and
  climb out.
- The one way to lose the stone: Air jumps out of the pocket in the half second after the stop door
  opens and before the stone has arrived. The stone then settles in the empty pocket, where nobody can
  get below it. It takes a deliberate jump with nothing on Air's head to do this; there is nothing to
  gain by it.

## Shortcuts that were closed

- **Air carries the stone straight to the stairs.** The stair gate opens only from the loft button, and
  the loft is reachable only by the fan, which the stone has to be held on. Scripted:
  "Air carries the stone straight to the stairs".
- **Fire props the stair gate open with its body,** so the clock does not matter. A closing gate rests
  on Fire's head, 30 px up; Air with the stone is 60 px tall and does not fit. Scripted: "Fire props
  the stair gate open so the clock does not matter".
- **Air holds the fan on by braking.** Covered by the co-op check (the level cannot be finished while
  Fire idles in its door): Air braking takes the stone with its first jump.
- **A boost into the loft.** The loft is closed except for the fan gap and the drop hole, both ten
  tiles above the hall; a two-player boost reaches about seven.
- **Air into the stairwell over the wall.** The wall beside the gate runs to the ceiling.
- **Fire on the stairs.** 3-tile steps, and Fire's jump is 2.7 tiles.

## Kinship with the campaign

Nearest are **Long Haul** and **Hod Carrier** (Air carries a crate or boulder on its head) and
**Rockslide** / **Express** (a rolling boulder stopped by a body). Here no level has the group without
Earth facing a boulder that only Air can lift, and none uses the difference between the two brakes:
the tall body parks the stone, the short body takes it away. The stone is never pushed by anyone.

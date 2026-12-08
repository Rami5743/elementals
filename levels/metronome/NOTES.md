# Metronome

**Introduces:** a rolling stone in a trough is a pendulum. Let go at the top of one flank, it
swings down, up the other flank, back again, and only comes to rest after a few swings (here,
with a two-tile flat bottom, about 2.5 s). The gate is wired, inverted, to heavy plates under the
stone's three resting places (the bottom of the trough, the shelf at the top of the right flank,
the rim at the top of the left one), so the gate is open exactly while the stone is anywhere else:
while it swings, and while Earth is pushing it up a flank. The swing is a fuse.

Group: Water + Earth + Air. Motor: on (one race, retryable without loss). The one element
barrier is the wheel (a turbine), which only Air can turn.

## The intended solution

1. Air rides the draught in the start room (it lifts only her) into the loft, a one-tile crawl
   floored with mist, and stops at the wheel (a turbine) at its near end. The wheel is the
   trapdoor's second key: she has to be holding it when the trapdoor is wanted, so she cannot go on
   to the far room yet.
2. Water drops down the hole into the water-floored passage and walks to the hatch under the
   trough. The hatch is open only while the stone sits on the right-hand shelf.
3. Earth goes through the mud tunnel to the stone, which starts on the left rim. He climbs onto
   it for his gem (easy from the stone, a full jump from the floor), gets down behind it and tips it into the
   trough. It swings (the gate opens and shuts with it: this is the level showing its rule), then
   settles at the bottom.
4. **Right:** Earth pushes the stone up the right flank onto the shelf. The hatch opens; Water goes
   through and climbs onto the first ledge of the shaft. Above her is the trapdoor, open only while
   the stone sits on the left rim.
5. Earth hops over the stone, pushes it off the shelf and steps off the shelf plate. It swings and
   settles (the hatch shuts behind Water; nobody is at the gate to use this swing).
6. **Left:** Earth pushes the stone from the bottom up the left flank onto the rim. With Air on the
   wheel, the trapdoor opens (it wants both: stone on the rim *and* the wheel turning); Water climbs
   to the top of the shaft, the near end of the one-tile corridor, right at the gate. Now Air is
   free: she runs the length of the loft, drops onto the raised block in the far room, takes her gem
   with a jump over the far room's floor (only she jumps that high) and waits at the block's foot.
7. Earth hops over the stone on the rim, pushes it off and steps back into the tunnel (off the
   rim plate). It swings; the gate opens; Water runs the swing: gate, then her own ford, then the
   far room. The stone settles and the gate shuts.
8. Water climbs onto Air's head and from there onto the block (three tiles: she cannot alone), takes
   her gem at its end and stands on the freeze pad. The ford freezes.
9. **Right again:** Earth walks down the left flank and pushes the stone up the right flank onto the
   shelf once more, hops over it, pushes it off and **races its swing**: off the shelf, past the
   shaft top, through the gate before the stone settles, over the ice. Recorded: he reaches the gate
   in the second of the swing's three openings, about 1.3 s before the last one shuts; arriving in
   a dip only makes him wait a moment.
10. Earth climbs Air's head onto the block, Air jumps up herself (she alone can), and Water steps
    off the pad into her door.

## Why each player is needed

- **Earth** is the only one who can push the stone, so the only one who can wind the clock, and
  the mud tunnel (one tile high, nobody jumps in it) is the only way to the trough. He winds it
  three times, to two different places, and runs the last swing himself.
- **Water** is the only one who can walk the water-floored passage to the hatch and the ford
  before it is frozen, and the only one who can stand on the freeze pad. Without the ford frozen
  Earth drowns at the end of his race.
- **Air** is the only one who can work the wheel (a turbine, in a loft only the draught reaches):
  the trapdoor in Water's shaft needs it turning while the stone is on the rim, so Air's timing is
  tied to Earth's second wind. Afterwards she is the only one who reaches the far room without the
  gate and the only one who can jump onto the block, so she is the step for Water (to the freeze
  pad) and for Earth (home). The loft is long, so the freeze, and so Earth's race, waits on her.

## The insight

The gate is not opened by the stone but by the stone *moving*, and Earth, who sets it moving, is
standing at the top of the trough, the furthest point from the gate. So every swing is a fuse that
he lights for whoever is already waiting at the gate. Water's way to the gate has two doors keyed to
the stone's two high resting places, so the first winds are spent getting her there, in the right
order (shelf, then rim, with Air on the wheel for the second), and only the last swing is his, after the ford she freezes is ice.

## Likely failures and how players recover

- **Earth winds the stone left first** (it started on the left, so the rim feels like its home).
  The trapdoor opens, but Water is still below the hatch, which wants the stone on the shelf. He
  winds it right, then left. Costs one wind, about eight seconds.
- **Earth lets the stone go before Water is through the door it opened.** The door shuts again and
  the swing is wasted: wind again.
- **Earth stands on a plate.** He is as heavy as the stone, so standing on the shelf or the rim
  plate keeps the gate shut. He has to step off (the first hint says so).
- **Earth races before the ford is frozen.** He drowns in it: a restart. The ford is plainly water,
  Water walks it in front of him, and the third hint names the order.
- **Water misses her swing,** or **Earth misses his race:** the stone is at the bottom and Earth is
  still on the near side, so he winds it again. Water's place at the shaft top and on the pad do
  not change, so the ford stays frozen. Only time is lost.

## Shortcuts that were closed

- **Earth races before the ford is frozen** (scripted: he dies in the ford, one tile high under a
  roof, so nobody hops it).
- **Water reaches the freeze pad alone** (scripted with Air waiting up on the block instead of at
  its foot: Water cannot climb the three tiles).
- **Air skips the wheel** and goes straight to the far room (scripted: the trapdoor never opens
  and Water never gets to the gate).
- **Air comes by the water passage instead of the draught** (scripted): the passage leads her to
  the hatch and the trapdoor, and without her in the far room nobody is Water's step to the pad,
  so the ford never freezes.
- **Holding the gate with a head:** the gate is a one-tile door in a one-tile corridor, so nobody
  fits behind a holder, and `check` gives it no ? note. The trapdoor is a one-tile door in a
  one-tile shaft: no note either.
- **Holding the hatch (the one ? note).** The hatch opens only while the stone is on the shelf and
  leads only to the shaft, where the trapdoor waits for the stone on the rim. Holding the hatch with
  a body keeps open a door Water has already gone through; it skips nothing. Nobody else can be
  in the passage at all: its floor is water from the hole to the hatch.
- **Water rides Air's head up the draught** (scripted: the draught does lift the pair, but the
  loft is one tile high and floored with mist, so Water arrives on top with nowhere to stand but
  the mist, and Air cannot carry her through, as there is no room for a rider). This was a real
  hole in an earlier draft, where the loft was two tiles high on rock: Water reached the freeze pad
  in the first ten seconds.
- **Water or Air holding the stone:** nobody but Earth can reach the trough (mud tunnel under a
  one-tile roof), and the loft is sealed from it by rock.
- **Earth holding the stone mid-flank** opens the gate, but he is in the trough while he does it.
  For Water it would be a legitimate window instead of a swing; for himself it is useless.
- **The stone settling on the wrong bottom tile:** the trough's bottom is two tiles wide and the
  stone comes to rest on either; the bottom plate covers both (with one tile, the gate stayed open
  for good after a swing from the left).

## Kinship with the campaign

The nearest campaign levels are the timed-gate ones (*Portcullis*, plates far from their gates) and
the rolling-stone ones (*Flash*: a boulder rolls over a plate and the gate opens for a moment).
Here the timer is a visible machine nothing else is built on: the stone's own swing, which players
watch die down, wound and let go by the only player who can, and the gate is open while the stone is
anywhere but at rest rather than while it is on a plate. The way the doors to Water's route are
keyed to the stone's two ends of travel makes the winding a sequence (right, left, right) rather
than a single lever.

**What was tried first:** a brake (a player standing in the trough to hold the swing) and a belt
release; both made the race unnecessary, and any body in the trough holds the stone off its plates,
so the trough was given to Earth alone.

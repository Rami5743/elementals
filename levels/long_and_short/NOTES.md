# Long and Short

**Introduces:** one rolling stone thrown down the same chute twice, long and then short; whether
it flies long or drops short depends only on whether somebody stands at the chute's foot to stop it,
and the long throw has to come first, because it opens the only road to the foot.

Earth + Fire, motor challenge. Solved in 27.4 s (par 55 s). One timed window (the race, 2.0 s of
slack), one precision moment.

## The intended solution

The stone starts in the mouth of the feed: a one-tile tunnel whose floor is a belt, running from the
bay down to the crest of a four-tile slope. At the foot of the slope is a one-tile lip, then a drop
into a cave. Two things can happen to a stone that leaves the lip:

- **at full speed it flies long**, over the short ledge under the lip, lands far out in the cave,
  rolls down into the far chute, rides the return belt to the lift and comes back up into the bay;
- **let go from a standstill at the foot, it only trickles over the lip** and drops onto the short
  ledge, whose heavy plate opens the floor hatch over home.

1. **The long throw.** Fire jumps up from the bay into his road and walks along it onto the lava
   in front of the clock. He presses it. For seven seconds the feed belt runs, the gate behind the
   mouth opens and the mouth itself shuts behind the stone. The stone rides the belt to the crest,
   rolls down at full speed and flies long. Falling down the far chute it presses the plate that
   opens (and latches) the hatch in Fire's road, right above the lip.
2. **The lap.** The return belt carries the stone to the lift; a heavy plate along the belt calls
   the lift down, and the lift brings the stone up through a one-way ledge into the bay. Meanwhile
   Earth climbs down the ladder beside the lift shaft for his gem and back up.
3. **Loading.** Earth pushes the stone off the lift into the mouth of the feed (it can go no further:
   the gate behind the mouth is shut while the clock is idle).
4. **The race.** Fire presses the clock again and runs: along his road, through the open hatch onto
   the one-way ledge in the shaft, Down onto the lip. The feed is slow, so he gets there first, with
   2 s to spare at full speed (122 ticks, measured).
5. **The brake.** The stone comes down the slope and stops against Fire, on the last cell of the
   slope.
6. **Letting go.** Fire jumps straight up onto the one-way ledge above him. The stone, starting from
   rest, creeps over the lip (the lip's edge is a one-tile belt running toward the drop, so it can
   never stall there) and drops onto the short ledge. The home hatch opens.
7. **Home.** The feed is sealed to walkers, so Fire's way back is the stone's way round: off the lip,
   with a leap out over the cave for his gem, down the far chute, along the return belt and up the
   ladder beside the lift. Both drop through the home hatch into their doors.

## Why each player is needed

- **Earth** is the only one who can move the stone: he loads it into the feed after the lap (and it
  only goes in through the mouth, where the gate stops it at the same place every time).
- **Fire** is the only one who can start the feed, because its clock stands on lava, and therefore
  the only one who can be the brake: a stone is stopped only by a body already standing in its way,
  the feed behind it is sealed, and the only other way to the foot is Fire's own road and hatch. He
  has to start the stone and then beat it to the foot.

## The insight

The short throw is the one you want, and it cannot be the first one. The brake's road (the hatch)
opens only when a stone has gone long, into the far chute; so the first throw has to be thrown away
on purpose, and the return lap that brings it back is the price. Once that is seen, the rest is the
race: Fire presses his own clock and outruns his own stone.

## Likely failures and how players recover

Every one of these costs a lap of the stone or a walk, never the level; `recovery.mjs` plays each
of the first four and wins.

- **Fire is too slow in the race.** The stone flies long again, goes round, and comes back up the
  lift; Earth loads it, Fire walks home the long way and races again. (Recovery 1.)
- **Fire steps forward off the lip instead of jumping up.** He drops into the cave and the stone
  follows him wherever it goes; if it did not land short it comes round on the lap, and they throw
  again. Fire comes home through the cave and up the ladder. (Recovery 2.)
- **Fire presses before Earth has loaded.** The mouth is shut while the clock runs, so Earth's push
  does nothing; the clock runs out, Earth loads, Fire presses again. (Recovery 3.)
- **Earth goes down the ladder and stands on the return belt as the stone comes round** (on the
  plate that calls the lift, right in front of the landing). The lift still takes the stone, and
  Earth climbs back up the ladder; if the descending lift ever pushes a player through the landing,
  the pocket under it opens onto the foot of the ladder. (Recovery 4.)
- **Waiting at the foot first.** Fire can reach the foot by the hatch before pressing, but then
  nobody can press the clock; he walks the long way back.
- **The ladder well** is a way down for anybody (Down through the one-way bay floor next to the
  lift) and always a way back up: nobody can get stuck on the return belt.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports each as failing, for the
reason given.

1. **Earth starts the feed so Fire can wait at the foot.** The clock stands on lava; Earth dies
   reaching for it.
2. **Fire brakes the very first throw.** Before the long throw the hatch is shut, and the feed is
   plugged by the stone itself, so there is no way to the foot ahead of it.
3. **Fire presses first and waits at the foot; Earth loads afterwards.** The mouth is shut while
   the clock runs; when it opens again the feed has stopped. A stone half in the mouth when the
   clock starts is still on the feed belt (the belt runs under the mouth and carries a stone that
   overlaps it by 2 px), so a stone cannot be held back in the mouth as a doorstop and pushed in
   later.
4. **Earth stands on the short ledge himself** (a heavy plate reads Earth). He cannot get there:
   the feed is sealed to walkers (the mouth is open only while the gate behind it is shut, and the
   gate only while the mouth is), and the cave is reached only from the lip. Even standing on it
   would not help: the home hatch is a floor hatch, nobody can hold it open with their head, and it
   shuts the moment the plate is let go.
5. **Earth pushes the stone over the crest by hand** while Fire waits at the foot. The gate behind
   the mouth is shut whenever the clock is idle, so the stone goes no further than the mouth.
6. **Fire sinks through the lava over the gate into the feed.** A liquid is a floor to its owner.

`check` warns that Fire "can jump over door gate at (28,5) from the right": the column above the
gate is open because Fire's road runs over it. It is a false positive: directly above the gate is
the lava under the clock (a floor to Fire, death to Earth), and from inside the one-tile feed nobody
can jump at all. Shortcut 6 tries it.

The two `?` notes (the mouth and the gate can be held open by a body) skip nothing. A body standing
in the mouth or under the gate is standing exactly where the stone has to pass, and the stone stops
against it like against the door, so a held door never lets the stone in at any other time than the
clock does. The only body that can reach the gate from inside is Fire walking up the chute during a
clock, and he can do nothing there but leave.

The return lift carries only the stone in practice: it answers to a heavy plate, and players have
the ladder. The bay floor over its shaft is a one-way ledge, so nobody ever falls into the shaft
when the lift is down, and anybody standing on the lift when it leaves is left behind on the ledge.

## Length

27.4 s. I designed for a third phase and tried two. A third throw onto a middle ledge (stopping the
stone one cell up the slope) would have been the same action again with a second precision moment,
and it lands within a few pixels of the short ledge: padding, not puzzle. An unload against a
looping lift's pause (Earth taking the stone off the lift in time) was the first version of the
lap; it was only waiting, and a missed unload let the lift come down onto the stone and jam the
shaft for good, so the lift now waits for the stone instead. Neither was real puzzle; the level is
left at two throws and a lap.

## Novelty

`node tools/novelty.mjs long_and_short`: **PASS (new here)** on `brake-sets-the-throw` and
`first-run-through-second-stopped`, neither used by any 2-player level. I first coined
`brake-starts-its-own-stone` (Fire starts the feed himself and must beat the stone to the foot), but
it is the same beat as Fly Ball's `outrun-the-cargo-to-the-drop` (Fire starts the belt himself and
outruns the stone to the drop), so the level is tagged with that existing idea instead. The core is
not Brim's (riding a rope and braking it) or Buffer Stop's (where a stone parks against a body): here
the brake decides how far the same stone flies, and the order of the two throws is forced.

## Kinship with the campaign

- **Brake** (`l70_brake`) is the nearest: a partner stands at the foot of a slope, the boulder stops
  against them, they jump back over it and it rolls on slowly onto a passing lift. Here the slow
  release is one of two outcomes of the same chute, and the puzzle is that the other outcome (the
  stone flying long) has to come first.
- **Express** (`l69_express`): Fire's button in the lava starts the belt that feeds a boulder down a
  slope. Here the button is also the starting gun of a race to the foot.
- From this repo, **Fly Ball** shares the race (Fire starts the cargo and outruns it); there the
  stone is caught on Fire's head under a drop, here it has to be stopped and let go, and the race is
  only the second half of the level.

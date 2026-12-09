# Fly Ball

**Introduces:** a stone that falls off the end of a belt lands on whoever stands under the drop, so
Fire has to start the belt himself and then outrun the stone to the bottom of the drop.

Fire + Earth, motor challenge. Solved in 30.8 s (par 65 s).

## The intended solution

1. **Down to the lane.** Fire walks left through the one-tile lava crawl and drops down the shaft
   into his lane. Earth cannot follow: the crawl's floor is lava and its roof is one tile high.
2. **The gallery door.** Fire stands on the plate at the left end of the lane; the door across
   Earth's gallery opens and Earth walks east. When Fire steps off, the door shuts behind Earth for
   the rest of the level: he is on the lift side for good.
3. **Fishing the stone out.** The stone starts floating in the lava well with the lift parked
   under it. Earth drops to the ledge and throws the lever: the lift rises through the lava and
   brings the stone up to the end of the belt. (Earth takes his gem with a jump while it climbs.)
4. **Winding it away.** Earth pushes the stone off the lift onto the belt. The belt runs *away*
   from the well at 3 px a tick, faster than Earth walks, and carries the stone to its far end.
   Fire takes his gem in the lane and waits at the button.
5. **The race.** Once the stone is at the far end, Fire presses the timed button: the belt turns
   round (6 s), the lift sinks back under the lava, and the stone sets off toward the well. Fire runs
   east along the lane, hopping two kerbs, and stands in the lava at the foot of the drop. The stone
   falls off the end of the belt onto his head.
6. **The scale.** Fire wades east through the lava with the stone on his head. A lintel one tile
   high takes it off onto the heavy plate behind it, which opens Earth's door.
7. **The way home.** Fire's door is back up on the gallery. He rides the updraft behind the lintel
   up to a one-tile corridor that comes out above the well, and waits at its end. Earth throws the
   lever again: the lift sinks past. Fire drops into the lava, Earth throws it back, and the lift
   carries Fire up to the belt, which takes him to the gratings at its far end. He jumps up through
   them into his door; Earth walks into his.

## Why each player is needed

- **Fire** is the only one who can stand in the lava at the foot of the drop or wade across it, so
  he is the only possible catcher and carrier. He also holds the gallery door for Earth and is the
  only one who can reach the button (it is in his lane, behind lava).
- **Earth** is the only one who can push the stone, and the stone has to be pushed off the lift
  onto the belt; he also works the lever that fishes the stone out of the lava and later brings
  Fire up. Fire cannot push a stone at all, and nobody but Earth can be on the gallery side.

## The insight

The stone can only reach a head by falling on it, and the only thing that drops it is the belt
that Fire himself turns round from far away. So the catcher has to send the cargo and then beat
it to the drop. The counter-intuitive part is the wind-up: the stone has to be sent *away* from the
well first, all the way to the far end, because the length of its ride back is Fire's head start.

**Motor window (measured with a probe that replays the solution to the press and then delays
Fire's start):** a runner who hops both kerbs cleanly can set off up to **120 ticks (2.0 s)** late
and still be under the drop in time; the clean run itself takes 166 ticks. Never frame-perfect: the
catch zone is about 1.4 tiles wide, and the well is marked by its lava.

## Likely failures and how players recover

Every one of these is played and won in `recovery.mjs` (4/4).

- **Pressing as soon as the stone is on the belt** (the obvious move). The stone turns back after
  a short ride, beats Fire to the drop and floats on the lava. When the 6 s window ends the lift,
  parked under it, rises and brings it back to the end of the belt; Earth pushes it on again.
- **Starting the run late, or fumbling a kerb.** Same as above: the stone floats, the lift fishes it
  out, one more wind-up.
- **Standing in the well with the stone after the catch.** When the window closes the lift comes up
  under Fire and jams him, stone and all, under the roof of the belt tunnel. Earth cranks the lift
  back down; the stone is still on Fire's head.
- **Earth cranks the lift down with the stone on it.** The stone sinks back into the lava and
  floats; cranking up again brings it back.
- **Earth expects to drop the stone onto Fire.** He cannot: the belt runs away from the drop faster
  than he walks, and cranking the lift down with the stone aboard just floats it on the lava.

Nothing on any route kills: the crawl and the well are plain lava that Earth never needs to touch,
and the ledge beside the lift shaft has a hatch that is open only while something stands on the
raised lift (a plate at the lift's top stop), so Earth can never step into an open shaft.

## Shortcuts that were closed

Scripted in `solution.mjs` and failing in `check`:

- **Earth cranks the lift down with the stone onto Fire waiting in the well** — fails: the lift
  stops on Fire's head with the stone on the platform above him, then floats it on the lava; the
  scale is never pressed.
- **Earth goes through the lava crawl to press the button while Fire waits at the drop** — fails:
  Earth dies in the crawl. The crawl is one tile high, so he cannot jump it.

Thought through:

- **Earth pushes the stone over the end of the belt onto a waiting Fire.** The belt runs away from
  the drop at 3 px a tick against Earth's 2.6; the only time it runs toward the drop is Fire's
  window, while the lift is down and Earth is on the ledge behind the hatch.
- **Earth brakes the stone on the belt to give Fire more time.** Earth can only get onto the belt
  through the gratings at its far end or from the lift. From the lift the belt sweeps him to the far
  end; at the far end he can stand in front of the stone, but the tunnel is one tile high, so he
  cannot hop out of its way, and if he holds it he holds it for the whole window. He can jump up
  out of the gratings only in the first moments before the reversed belt drifts him from under
  them, which buys Fire well under a second.
- **The stone carried somewhere it cannot come back from.** Fire with the stone on his head can only
  shed it at the lintel (onto the scale) or at the mouth of the one-tile corridor, which drops it
  back down the well onto the lift. The corridor is one tile high for exactly that reason.

### The `?` notes from `check`

- **"pass" (gallery door) can be held open.** Only Earth ever needs to go through it, and he is
  the one who would be standing under it; holding it open for Fire leads Fire nowhere he can use
  (the ledge and the lift top, never the button). Skips nothing.
- **"home" (Earth's door) can be held open.** It opens only when the stone is on the scale, and the
  stone stays there for good. Skips nothing.
- **"hatch" can be held open.** It is a safety rail between the ledge and the lift shaft; nothing
  lies behind it but the shaft. Holding it open lets Earth step into the shaft at his own risk and
  skips nothing.

## Kinship with the campaign

Nearest campaign level: **Express** (`l69_express`), a gate at the foot of a slope that opens for
three seconds while a fast boulder runs at it, and **Furnace Line**, where a belt carries a boulder
to a furnace against a clock. In both, the race is between Earth and the stone and the stone only
has to arrive. Here the racer is the *catcher*: Fire sends the cargo himself and must be standing
under the drop before it falls, because a head is the only thing that can carry it on. Nothing in
the campaign puts a stone on a head by dropping it on a runner.

In this repository the novelty check names **Breakwater** as the nearest core by wording (both
mention a stone and a drop). Breakwater stops a stone in mid-air over a drop with a body in a
draught; here nobody stops the stone, it has to land on the right head.

Novelty: `PASS (invented)` with two new keys, `outrun-the-cargo-to-the-drop` and
`the-cargo-loop-carries-the-courier-home`.

# Plucked

**Introduces:** a wind that lifts the passenger off a moving ferry. A rolling stone is the only boat
over the sludge. A gale stands over the end of its run, and it lifts a light rider straight off the
stone into a loft, while the stone rolls on without her. Earth, whom no wind lifts, always rides
through. So *where you get off* is decided by whether the wind is blowing at the moment you pass. The
wind is stilled by the same scale that opens the gate. So the one who opens the gate is also the one
who must let it go again, in the second or two while the stone is between the gate and the wind.

Fire + Water + Earth, motor on. 37.8 s recorded, par 75 s.

## The intended solution

The map:

- **The start hall.** It holds the stone, sitting in its pocket against the release gate, and Water's
  key: a hold button in a one-tile cell of water under a one-way ledge.
- **The run.** From the gate, a two-tile-high tunnel slopes down. It crosses a sludge flat (nobody
  follows the stone on foot) and comes to a two-tile mud span. The gale rises over the slope just
  beyond the span, up a shaft into the **loft**, where Water's door is. After the gale comes the
  **far door**, which only the stone's own weight opens, on a heavy keel plate laid over the span.
  Below the far door the run slopes into the **far bank**.
- **The far bank.** It holds Fire's key (a hold button in a lava alcove), Earth's heavy **scale**,
  Fire's and Earth's doors, and a three-wide lift in a shaft. The shaft is filled with a strength-2
  updraft and runs up to a two-high **corridor** along the top of the map. The corridor has a hole
  over the pocket and a ledge down into the start hall.

The release gate wants **any two** of the three keys: Water's button, Fire's button and the scale.
The scale also stills the gale while anything heavy stands on it.

1. **Earth goes down first.** His door is on the far bank, but his first job there is the scale. He
   climbs the ledge into the corridor, hops the hole over the pocket and walks into the lift shaft.
   The updraft holds up anyone light, but Earth falls straight through it. He stands on the scale,
   and the gale dies. Meanwhile Fire takes his gem in the hall, climbs onto the stone, and Water drops
   into her cell.
2. **Fire crosses with the wind stilled.** Water holds her button and Earth is on the scale. That is
   two keys: the gate opens and the stone rolls. Fire rides down the run and over the mud. The gale
   is off, so he stays aboard, and the stone opens the far door for itself on the keel. He rides
   down into the far bank, where the stone stops on the lift. Fire goes into his lava alcove.
3. **Earth hauls the stone home.** He steps off the scale, pushes the stone to the end of the lift,
   presses the lift's timed button and rides up beside it. At the top he pushes it along the corridor
   until it drops through the hole into the pocket. Then he walks back and falls down the shaft
   again.
4. **Water is plucked.** Water climbs onto the stone. Fire holds his button in the lava. Earth steps
   onto the scale: the gate opens, and the stone leaves with Water aboard. The scale has also stilled
   the wind. **Earth must step off again** after the stone is out of the gate and before it reaches
   the gale. Then the gale blows as she passes and lifts her off into the loft. She takes her gem in
   the far corner and goes home. Fire and Earth go into their doors.

## Why each player is needed

- **Water** is the only one who can stand in her cell, so only she can hold the home key. Without
  her, no crossing can start from the start hall. Fire's key is on the far bank, and the scale alone
  is one key. Her door is in the loft, so she is also the one who must be plucked.
- **Fire** is the only one who can stand in the lava alcove, so only he can hold the far key. Water's
  ride needs a second key besides the scale, and Water is the rider, so the far key is the only one
  left. That is why Fire must cross first.
- **Earth** is the only one heavy enough for the scale and the only one who can push the stone. The
  scale opens the gate for both rides and stills the wind for Fire's. Hauling the stone home up the
  lift and along the corridor is a stone-pusher's job. He is also the only one the updraft lets fall
  down the shaft, which is how he reaches the far bank first.
- `check` confirms it: the level cannot be finished while any one of the three waits in their door.

## The insight

The wind over the river decides who gets off where, and the person who controls it is on the far
bank, holding the gate open with the same foot. Two consequences take a while to see:

- **Fire must cross before Water, with the wind stilled.** This is because Water's ride needs a key
  that only someone already across can hold. So Earth, who looks like he should go last, has to be
  first across, to stand on the scale.
- **Water's ride is opened by stepping onto the scale and won by stepping off it again.** The scale
  is a key of the gate, so Earth must be on it for the stone to leave. It also stills the gale, so he
  must be off it by the time the stone gets there. A key you must let go of: this is the level's
  motor beat.

Length: designed for two rides and a haul home from the start. The bare idea (one pluck) would be a
15-second level. The crossing and the return of the stone are both puzzle: who has to be across
first, and how a stone that only goes downhill gets back up. 37.8 s recorded.

## The motor beat (measured)

The only precision moment is Earth's step off the scale on Water's ride. Measured with the probe in
the scratchpad: with the gate starting to open at tick 0, stepping off **anywhere from tick 24 to
tick 148** lifts her. That is a **125-tick window (2.1 s)**. Everything else is untimed:

- the lift's button runs for 360 ticks, and pressing it again restarts it;
- the far door is driven by the stone itself, not by a player;
- the two hold buttons are held as long as anyone likes.

## Likely failures and how players recover

Nothing is ever spent. The stone always ends on the lift in the far bank, whatever happens to its
rider. Earth can always haul it home. Any light player on the far bank can ride the updraft up the
lift shaft to the corridor and walk home. `recovery.mjs` plays the first three of these and wins each
one with nobody dead.

- **Earth steps off too late.** The wind is still off as Water passes, and she rides on into the far
  bank. She jumps into the updraft, goes along the corridor and drops through the hole back onto the
  stone once Earth has hauled it home. Then they try again. (Recovery case 1, 62 s.)
- **Earth steps off too early,** before the stone is out of the gate. The gate shuts behind the stone
  and scrapes Water off it. The stone goes down alone. Water steps back into the hall, Earth hauls the
  stone home, and they try again. (Case 2, 57 s.)
- **Fire boards and Water holds before Earth is on the scale.** One key opens nothing. The gate opens
  the moment Earth arrives. (Case 3.)
- **Fire rides while the wind is on.** He can't. The only two-key pair without the scale is Water's
  button plus Fire's own, and Fire can't hold his while riding. The same holds for any light rider: a
  ride with the wind blowing always needs the scale held and let go, which is the motor beat.
- **A rider walks off the moving stone.** Forward on the run, the stone rolls under them again and
  carries on (probed at every point of the run). Walking backward strands the rider on the run's
  slopes, between the sludge flat and the mud: alive, out of reach of the wind, and the stone goes
  down to the lift without them. The next stone sent down stops against them on the slope, where it
  rolls on again as soon as they climb aboard. (Probed for the stopping, not scripted end to end.)
- **A player walks into the mud or the sludge.** That is a death, and always a deliberate step into
  a visible liquid. Nobody needs to go near either: they are the stone's road.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in solution.mjs, and `check` fails if one finishes the
level:

1. **Fire drops down the lift shaft** instead of riding the stone. The updraft holds him at the top
   (`fire timed out waiting for fire down the lift shaft`). The shaft is one-way by weight: Earth
   falls, the light players are held.
2. **Fire rides the lift down** while Earth sends it up. The updraft lifts him off the platform the
   moment it starts down. Nobody light can ever ride the lift down.
3. **Water walks down the run behind the open gate** and makes for the wind on foot. The sludge flat
   halfway down kills her (`water died`). Nobody follows the stone on foot, and nobody can reach the
   wind without it.
4. **Water props the release gate with her head** and boards the stone when it comes home. The door
   resting on her head stops her climbing onto the stone (`water timed out waiting for water lifted
   into the loft`). The moment she steps away, the door shuts on the stone again.
5. **Water runs ahead off the stone with the wind stilled,** then makes back up for the wind from
   the far bank. The far door is shut in her face. It opens only for the stone's weight on the keel,
   and the stone is already down on the lift (`water timed out waiting for water back up to the
   wind`).

Holes closed in the layout itself, while building:

- **The ground around the gale is unstandable,** with two tiles of mud before it and the far door
  after it. In an earlier draft a rider could step off near the gale onto rock, wait for the wind,
  and skip the timing. In another, the stone dropped off a ledge into the far bank and left a trailing
  rider standing on the lip, right beside the wind. The run now slopes all the way down into the far
  bank, so no rider is ever left on a lip.
- **The tile under the gale is a slope, not a flat.** A stone stopped against a body on a flat stays
  there for ever; on a slope it rolls on as soon as the body moves. An earlier draft let a rider who
  held right run ahead and park the stone on the flat under the wind.
- **The span is mud, not sludge.** If the stone is ever parked there, its weight on the keel holds the
  far door open, and Earth can wade in and push it on.
- **The lift is one-way for the light players.** The updraft in its shaft lifts them off the
  platform, so no light player can ride it down to the far bank, and Fire's only way across is the
  ride with the wind stilled.
- **Water's key is in water and Fire's in lava.** So Earth can never hold either: if he could hold
  Water's, Water could be sent with the wind blowing and no timing at all.

The `?` notes from `check`:

- **The release gate.** A body under it is the stone's own obstacle: the stone rests against them.
  The door is on their head, so they can't climb aboard, and when they step away it shuts in 4 ticks,
  long before the stone reaches it (shortcut 4). Partners who follow through reach only the top of
  the run, above the sludge flat (shortcut 3).
- **The far door.** It opens only while the stone weighs on the keel, so the only body that can be
  under it is a rider who walked off the stone at that exact instant. Holding it from there leads
  back up to the wind, but only for someone who made an eight-tick walk-off at the far door, which is
  harder than the 125-tick window it would replace. Everyone else coming from the far bank finds it
  shut (shortcut 5).

## Kinship with the campaign

- **Ferry** is the nearest: a boulder takes one of you through the tunnel, and the others need a
  bridge.
- **Flash**: a boulder rolls over a plate nobody else can reach and the gate opens for a moment. Here
  that is only plumbing (the keel and the far door).
- **Updraft**: a gale that blows for a few seconds.

In Ferry the boulder is a way through. Here the ride is the same for every rider, and where you get
off is decided by somebody else's foot on a scale two rooms away. No campaign level takes a passenger
*off* a moving ride, and none makes the one key that sends the ride also the one that must be let go
in time for it to arrive.

## Review checklist

1. **A campaign level's action?** No (see kinship). Riding a stone is Ferry's. Being lifted off it in
   mid-ride by somebody else's timing is new.
2. **One barrier per element?** No element barriers. The water cell and the lava alcove are keys.
3. **Order forced?**
   - Nothing stands in for the scale: the stone is the ferry, and it can't be in the pocket and on the
     far bank at once.
   - The lift is three wide, but riding beside the stone gains nothing: Earth is meant to.
   - No two keys open the gate for a light rider with the wind blowing, unless the scale is pressed
     and released.
4. **Invisible rule?** That the wind takes a light rider off the stone is the level's first sign
   ("The wind takes whoever rides light."), hung over the loft and on screen from the start. That
   the scale stills the wind is the far bank's sign, and the wind's on/off look shows it the moment
   Earth steps on.
5. **A quirk plus a walk?** No: two rides with opposite needs and a haul home in between.
6. **Interchangeable roles?** No. Water's key is in water, Fire's in lava, and the scale and the
   stone are Earth's. Swapping Fire and Water fails at once: whoever crosses first must hold the lava
   key.
7. **Bookkeeping?** Three keys, one gate, one wind.
8. **Padding?** The haul home is the cost of the crossing. It is one lift ride and an 18-tile push,
   and nothing is climbed twice. Earth's walk down at the start is the opening's twist: the one
   whose door is on the far bank has to get there first, by the back way.
9. **Demanding ending with no retry?** The step-off is retried in place: too early or too late, the
   stone comes home again (recovery cases 1 and 2).
10. **A gem each?**
    - Fire's is in the start hall, a few steps back while Earth heads down.
    - Earth's is a hop over his own door on the far bank.
    - Water's is in the far corner of the loft.
11. **A campaign name?** No (checked by `tools/audit.mjs`).
12. **A gate held with a head?** Answered above and by shortcut 4.
13. **A rider where only the carrier should go?** Only one rider fits on the stone under the
    two-high roof. Riding on Earth's head through mud would need the far door, which nobody but the
    stone opens.
14. **A plate on a one-way ledge?** No. The keel lies over mud and the scale on rock.
15. **Too long or abstract?** 38 s: a stone, a wind and a scale.
16. **A wrong idea first?** Yes, three:
    - Water rides first: with only the scale held there is one key, and the second key she needs
      is Fire's, on the far bank, where nobody is yet.
    - Earth stays on the scale for Water's ride, and she sails past the wind.
    - Earth goes last, as the one whose door is "on the way".

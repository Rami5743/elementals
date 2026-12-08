# Ice Lid

**Introduces:** a lift that stops under whatever is shut over its rider. Loaded, it waits for good
the moment the top of its load meets a shut lid or a block of ice in its shaft; empty, it runs
straight through both. Fire, who never rides it, opens the lid from a plate beside the shaft and
melts the ice from a pocket on the far side, and each release lets the rider up one notch.

Fire + Air. Motor challenge off: no timing, no jump wider than two tiles, and every gate that
matters stays open for as long as the rider waits.

## The intended solution

1. **Air rides the lift** (a loop lift from her room to the loft). It stops for good under the
   stone lid across the shaft. The plate hung at that height (`seat1`) is held while she waits
   there, and opens the gate of Fire's cell.
2. **Fire leaves his cell**, climbs the gratings of his corridor into the west chamber, and walks
   east into the pocket beside the lid, onto its plate. The lid opens over Air's head.
3. **Air goes up one notch**, to wait under the ice on `seat2`. `seat1` is let go, so the cell gate
   shuts behind Fire; `seat2` opens gate 2 on his way west. When he steps off the plate the lid
   shuts again, under her now.
4. **Fire goes the long way round**: west through gate 2, up the west well into the loft, across
   it, and down the gratings of the east well into the east chamber (his gem is in its corner).
5. **Fire melts the ice** from the east pocket beside it.
6. **Air rides on up to the loft.** Fire climbs the east gratings back to the loft, and both go
   home.

About 33 s. Par is 70 s.

## Why each player is needed

- **Air** is the only load the lift will carry: Fire starts locked in his cell, and the only thing
  that opens it is someone waiting under the lid. Once she is aboard she cannot get off: the shaft
  is one tile wide and walled at both notches, so she holds each seat for exactly as long as Fire
  needs it.
- **Fire** is the only one who melts ice, and he never rides the lift (on it he would melt straight
  through the ice on the way up, which is the drill the level stops him doing). He reaches the lid
  plate and then the ice only by the road the rider's current notch opens.

## The insight

The lift is not broken when it stops: the stop is the machine. A loaded lift waits under a lid or
ice for as long as it is loaded, and the plate it waits on is the key to the other player's next
door. So the obvious first thought (Air gets off and goes to help) is wrong: she has to stay where
she is, stuck, while Fire works his way round to release her. And the release that moves her up is
the same thing that shuts the door behind him: when the lid opens, his cell gate closes, and he can
only go on.

The two notches are released by different hands on purpose. The lid is opened by a plate anyone
could stand on, but only Fire can reach it; the ice can only be released by Fire's touch, and only
from the far side of the shaft, which is the whole loop of the level away.

## Likely failures and how players recover

All three of these are played out by `levels/ice_lid/recovery.mjs` (`node levels/ice_lid/recovery.mjs`),
which makes the mistake, hands over to the solution's steps, and wins.

- **Air waits in her room for Fire to come out.** Nothing opens his cell until she rides. Cost: time.
- **Air misses the lift** (it leaves at once and loops). She waits for it to come round. If she
  steps into the empty station she lands in a pit two tiles deep, which the lift never touches;
  she jumps out and takes the next one (recovery 3).
- **Fire steps off the lid plate too soon.** The lid shuts on Air halfway up and the lift waits
  under it with her; gate 2 never opens. He steps back on (recovery 1).
- **Fire tries to step onto Air's head** as the lid opens, to ride up and melt the ice from below.
  Her head is level with the pocket floor at that instant, but the lift leaves at once and a lip of
  two pixels stops a walk. (Scripted as two shortcuts, below.)
- **Fire drops down the open shaft** (or presses Down on the grating at the pocket): he lands at the
  foot of the shaft, jumps out of the station pit, walks back through the crawl to his corridor and
  climbs again. Air is still under the ice, so gate 2 is still open (recovery 2).

## Shortcuts that were closed

- **Fire rides the lift and melts the ice from under it.** He can only reach the lift once Air is on
  it, and from then until the end it is waiting under the lid or the ice with her aboard; the only
  time it is free again is after the ice is gone.
- **Fire steps aboard on Air's head** as the lid opens (with Air in the middle of the lift, and
  hugging its west edge so that her head is as close to the pocket as it can be): scripted, both
  fail; the lift is gone before he gets onto her, and the shaft above the pocket is too high to
  jump.
- **Fire melts the ice from the lid pocket.** It is three tiles above and one across, behind rock.
- **Air steps off at a notch.** Both notches are walled on both sides: at the lid she is in row 12
  and at the ice in row 8, where the shaft has rock either side.
- **Air flicks the first seat from the foot of the shaft** (hopping on the lift as it starts) so that
  Fire slips out of his cell and rides: scripted, fails; the hop never reaches the seat.
- **Air walks round into Fire's side and climbs his road** (the crawl at the bottom joins her room to
  his corridor): scripted, fails at gate 2, which only something waiting under the ice opens. She
  could stand on the lid plate there, but with nobody on the lift it opens nothing.
- **Gates held open with a head (the two `?` notes).** The cell gate and gate 2 are on Fire's road
  alone, and each opens only after the thing it waits for has happened: the cell gate while Air
  waits under the lid, gate 2 while she waits under the ice. Holding either one up lets nobody
  through who needed it: Air is on the lift, walled in, the whole time both are open, and before she
  boards both are shut. The lid itself never closes on anyone the solution needs past it (`check`
  raises no note for it).
- **Fire drops from the loft onto the ice** (through the grating of the lift's top stop): he can,
  once he is in the loft, which is after gate 2. He stands on the block, it melts, and he rides up on
  Air's head. That is just another way to do step 5.

## The barrier count

The first draft had two blocks of ice in the shaft, one per notch, which made two element barriers.
The low notch is now a stone lid opened by a plate in the pocket beside it: the same stop for a
loaded lift (measured: a loaded lift waits under a shut door just as under ice, and an empty one
runs through both), but released by a mechanism instead of an element. Only the last notch is ice,
so Fire's element is spent once, at the far end of his loop.

## Kinship with the campaign

The nearest campaign levels are the lift ones (Catch the Lift, Brake, Weighbridge) and the
seat-plate ones in this repo (Sent Up, where a lift goes down only while its seat in the lava is
held). What is new here is that a lid or ice across a lift shaft is a stop that only a load obeys:
nobody operates the lift at all, it runs on its own, and the only control is what is shut over the
rider's head. `novelty.mjs` notes that the core tag shares words with others; it shares no
mechanism with them.

The idea I tried first was an ice lid with side shelves, where the crate had to be sent up after
Fire: it failed because a crate pushed into an empty lift station jams a lift for good (measured).

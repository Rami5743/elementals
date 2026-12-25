# Back Draught: design on paper (before JSON)

Group: Fire + Earth + Air. Motor: ON. Order 483. (Replaces the first sketch, "Mail Coach":
a rolling stone that outruns a clock. Dropped: on any shared road a stone at 4 px/tick beats a
runner at 3.2 by only a quarter, so no clock can separate them with 1.5 s of slack, and the
liquid variant is just stone-ferry.)

## Core
"Air winds the wind from the top, and the wind she winds will not let her back down."
Core tag: `the-wind-you-wind-bars-your-way-down`.

## Map (planned)
- Hall (floor row 19). At its east end a one-wide 1.54 thermal (the flue) rising ~10 tiles to a
  sealed loft. The flue's mouth into the loft is plugged by a block of ice.
- The flue has TWO keys (wired in parallel): a heavy plate in the hall, out of reach of the flue
  foot (only Earth can hold it), and a turbine with a run-down that stands up in the loft.
- Beside the flue foot, one tile out of the wind, is where riders mount Air.
- The loft: exits, the turbine, and a hatch in its floor over a drop shaft back down to the hall
  (one-way: too tall to climb, no wind). The hatch is a wide door held open by a light plate in
  the loft.

## Jobs
- Earth: the only weight that holds the heavy plate, i.e. the only key to the wind from below.
  Also the passenger of the timed ride (Air can lift him in a 1.54 thermal).
- Fire: the only one who melts the ice plug, and only from Air's head under it (crown).
  Then the hatch-man in the loft: holds the plate that opens the hatch for Air's dive.
- Air: the only one the thermal lifts with a rider; the only one who can spin the turbine.

## Forced order (not readable off the map)
1. Air stands beside the flue foot, Fire climbs on, Earth stands on the heavy plate: wind on.
   Air steps into the flue, the tower rises, Fire's head melts the plug, both rise into the loft.
2. Earth is stranded on his plate: the wind needs him and he needs the wind.
3. Air spins the turbine in the loft (wind on for its run-down). Earth can now step off.
4. Air cannot go down the flue: the wind she just started lifts her. Fire holds the hatch plate,
   Air dives down the drop shaft, runs to the flue foot, Earth climbs on, Air steps into the
   wind and rises with him into the loft before the turbine runs down. (The motor beat.)
5. Everyone home in the loft.

## Twist / counter-intuitive step
The obvious plan for step 4 is "Earth gets off, Air comes down the flue to fetch him". With the
wind off (Earth off the plate) Air can come down the flue, but then nothing blows to take them up.
With the wind on she cannot come down at all. The way down is a different road, opened by Fire.

## Wrong plans
1. Air takes Earth first: the plug stops them; only Fire's head melts it.
2. Earth steps off the plate to ride: the wind dies. Needs the turbine, which is upstairs.
3. Air spins the turbine and tries to dive down the flue: she is blown back up.

## Motor
One timed run: turbine -> hatch -> drop -> run -> mount -> ride. Target >= 120 ticks of slack.
A miss: the wind dies with Air and Earth in the flue; they sink back to the foot (safe floor).
Air goes back up? Not alone (plug gone, but the wind is off). Recovery: Earth back on the plate
gives the wind, Air rises alone, spins again. Must verify.

## Open questions
- Rise speeds at 1.54: Air+Fire, Air+Earth; melt contact under the plug.
- Loft and drop shaft must be out of reach of boosts from the hall.

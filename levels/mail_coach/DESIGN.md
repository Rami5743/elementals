# Mail Coach — design on paper (before JSON)

Group: Fire + Water + Earth. Motor: ON. Order 483.

## Core
"You can walk to the gate, just never in time: the stone rolling down the hill is the only coach fast enough, and someone has to be aboard."
Candidate core tag: `stone-outruns-the-clock`.

## Jobs
- Earth: the only one who can push the stone up the hill to the crest, and the only one who can push it on below (second claim: the stone ends on a heavy plate by the exits).
- Fire: the clock (timed button) sits in a lava pocket under a one-tile roof: only Fire can press it.
- Water: the rider. Below the gate, her freeze pad turns the mud/water ford on the walkers' road to ice, which brings Fire and Earth down.

## Forced order
Earth loads the stone -> Water aboard -> Fire presses -> stone runs, Water through the gate -> Water freezes the walkers' road -> Fire and Earth come down -> Earth pushes the stone (second job) -> home.

## Twist / counter-intuitive
The obvious plan is to press and run the road round: it arrives after the gate shuts. The stone, which looks like the key for the plate by the exits, has to be spent first as a vehicle, and has to come down the hill with a rider rather than be pushed down the road.

## Wrong plans
1. Press and run the road: arrives late; retry costs a walk back up.
2. Send the stone alone / with Earth: Earth below cannot open the ford (no freeze pad), and the stone below without Water is useless until the others get down.

## Motor
One timed window: from the press to the gate closing, the stone must be released and arrive. Target slack >= 120 ticks from the worst waiting spot.
Retry: a stone that meets a shut gate stops on solid ground uphill of it; Earth pushes it back up the hill.

## Open questions (to measure)
- Stone run-out over the ford must end on solid ground.
- Make sure no rider can hold the gate with a head.

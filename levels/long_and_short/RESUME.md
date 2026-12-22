# Resume: Long and Short (2p, Earth + Fire, motor ON)

## Design
One rolling stone, one chute, thrown twice: the first throw must fly long (into the far catch, whose
latched key opens Fire's side road to the lava lip at the chute's foot, and whose lift hands the stone
back to Earth); the second must drop short into the near key that opens home, which happens only if
Fire is standing on the lava lip as the brake and then hops back uphill over it. The stone's release
clock stands on a lava island beside the loading belt, so only Fire can start it, and he must then
outrun the stone round by the side road to the lip (the race is the motor moment, >= 1.5 s slack).

## Passes
- level.json validates. Probes: unbraked stone flies over the short ledge into the chute (latches
  the hatch), rides the return belt, calls the lift (light plate along the corridor), comes back up
  to the bay. Braked stone (Fire on the lava lip at (17,10), released by jumping up onto the
  one-way ledge (17,8)) trickles onto the short ledge (15..16, row 12) and holds the home door.

## Fails
- `check`: "solution.mjs has no scripts for this group" (scaffold solution still Fire+Water).

## Next
- write solution.mjs (earth loads, fire presses clock at (27,3), phase 1 long; return; phase 2
  race over the road (row 3) and down the hatch shaft x=17). Tune feed belt speed for >=1.5 s slack.
- generator lives in the session scratchpad only; the level.json is the source of truth now.

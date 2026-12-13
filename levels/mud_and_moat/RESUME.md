# Resume: mud_and_moat

## Design
Two 2.7 gales under a low roof: Earth's mud pad throws a rider up and keeps Earth, Water's moat pad lifts Water with her rider (Earth's only way up). The mud wind needs Air on a turbine (180-tick run-down), the moat wind needs a stone (dropped by Fire's torch) on a heavy plate, and that stone must later be pushed onto the exit trapdoor's plate.

## What passes
level.json validates; generator in scratchpad (mud_and_moat/gen.mjs). Solution runs: Fire thrown up the mud wind, torch lit, stone drops, Water carries Earth up the moat wind.

## What fails
`water timed out waiting for through the drop at tick 1300 (at 25.03)`: Water does not drop through the one-way tile at x=24.

## Next
Trace Water at the drop; then Air's ride, the stone push and the exits. Then shortcuts, gems, recovery.

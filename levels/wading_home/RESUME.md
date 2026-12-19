# Resume: Wading Home (4p, motor off, order 440)

## Design
Every home stands on a shelf over its owner's own liquid (Fire's over lava, Water's over water, Earth's over mud), and whoever stands in their own liquid can lift a partner onto the shelf above it but can never be lifted there themself, so nobody can climb into their own home. Each player must get home through somebody else's pit and the upstairs gates, and the last one left downstairs needs a stand-in ladder: the single floating crate (pushable only by the owner of the liquid it floats in) or a frozen pool with Air standing on the ice.

## What passes
level.json validates; scripts run to tick ~2030 (Air in Fire's home at the turbine, Earth on the plate, Fire home).

## What fails
air could not reach x=12 (at 5.84) by tick 2031 — Fire stands in his door in Air's way.

## Next
Let Air hop over Fire (go without noHop), then finish the ice ending.

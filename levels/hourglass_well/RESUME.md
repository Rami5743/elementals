# RESUME: hourglass_well (4p, motor off, order 434)

## Design
A one-wide well is a queue: in at the top, out at the bottom, and when the foot walks out everyone
above sinks a storey onto the next plate. Earth must stand third (storey 3) for Fire's lift, Air at the
bottom for Water's door, and Fire must light the torch from a partner's head first, so Water goes down,
is flown back up the thermal by Air (after she douses its flames), and floors the second load W-A-E.

## What passes
level.json validates (generator: scratchpad hourglass_well/gen.mjs, copy in levels/hourglass_well/gen.mjs).

## What fails
solution: fire timed out waiting for "land in the well" (landing test too tight).

## Next
Loosen the landing test, run check until the scripts pass, then shortcuts + NOTES + recovery.mjs.

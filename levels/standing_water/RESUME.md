# Standing Water: resume notes

## Design
Fire + Water, motor off. A lid (wide door flush over a pit) is a bridge only while something stands on the pit's water, and the same plate opens the gate beyond it, so the only pier is Water, who can never use the bridge she builds; the one stand-in is a crate floating in a lava canal past the gate, which only Fire can wade out to, and Fire must bring it back and drop it in the pit beside Water so she can climb out and cross.

## What passes
level.json validates (rock pit under a 3-wide lid, water pocket under the middle bank with the plate, one-tile tunnel with the gate, loft with Water's home door, lava canal with the crate on the seat plate). Generator: scratchpad standing_water/gen.mjs.

## What fails
`check`: water timed out waiting for the crate to land in the pit (solution script still being debugged).

## Next
Trace the crate and Fire (`--trace 30 --ents crate,lid,gate,well`) and fix the push sequence.

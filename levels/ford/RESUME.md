# Ford — resume notes

**Design in two sentences.** Water + Earth, motor off: the marsh is strips of mud and water, and a
player can only cross the other's liquid riding on the head of the one it belongs to, so over mud
Earth must be underneath and over water Water must be; the stack can only be re-ordered where
there is headroom to climb onto a head, and under the 2-tile roofs the order is frozen. The puzzle
is a river-crossing: plan who carries whom, where the stack can be rebuilt, and which heavy plate
Earth must hold while the stack cannot exist.

Idea key (new): `the-wader-carries` — over each liquid its owner has to carry the other, so the
liquids write the stack order and only open headroom lets you change it.

## Measured so far (scratchpad probe)
- Earth carries Water across mud: rider safe. Water carries Earth across water: rider safe.
- Stack (60 px) passes under a 2-tile roof; Earth cannot climb onto Water under a 2-tile roof
  (it can with 3+), so low roofs freeze the order.

## Status
- level.json: scaffold only (kit.mjs new). Nothing passes yet.

## Next
- Lay out the map with a generator in the scratchpad; probe whether a freezepad or a plate hung at
  rider height over a liquid is touched by the rider.

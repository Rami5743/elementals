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
- Map (generator in scratchpad gen-ford.mjs): start bank A x5-9, mud M1 x10-15 with a shelf over
  x13-15 (light plate -> latched gate_mud), island B x16-19, pool W1 x20-27 with a shelf over x24-27
  (heavy plate -> latched gate_water), low roof (row 14) over x24-34: dry C x28-29, mud M2 x30-34,
  exits on D x35-36. Alcove x1-2 behind both gates holds the freeze pad (pool duration 1500).
  Earth-only mud tunnel under everything (rows 19-20) so a stranded Earth can always get back.
- check: solved in 23.4 s, 3/3 gems, both players required. No shortcuts scripted yet.

## Next
- Shortcut scripts: board under the low roof; Water jumps M2; Earth reaches water shelf from the
  island; Water reaches mud shelf from the start bank; stack through the tunnel.
- Lengthen toward 30 s with a real phase, then NOTES.md, meta.json, novelty, build, catalog.

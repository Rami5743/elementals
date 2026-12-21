# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (loop lift wired inverted to a plate band at rider height, so it runs only while nobody aboard stands) has one stretch of that band, X, also wired to the far gate: standing at X parks the ferry and opens the gate at once, so the open gate is never reachable by ferry, only by Air's glide off the parked deck, and Fire (who cannot glide) must be the one who parks. The level opens with a crate already parked at X (gate open, ferry out of Fire's reach): Air glides out to it and has to push the stand-in off, shutting the gate, then fetch Fire on the ferry; Fire parks at X, Air glides through and holds the gate from the far side with a turbine, Fire hops the rest of the way.

Planned layout: near bank high (4 tiles above the deck) with a one-tile slot at its lip (Air passes, a stack cannot); trench under the lane with a survivable floor and a climb shaft back to the near bank; ferry path [[15,14],[8,14],[20,14]] so it starts at X; gate G2 at x24, far bank x25+, turbine T and exits there.

## What passes
level.json validates; solution.mjs runs and `check` reports no problems (34.7 s, but the scripted riders miss X once and do an extra lap).

## What fails
Nothing in `check` yet. Known design issues: ferry path [15,8,20] makes X an end on every other lap (confusing); no gems; no shortcut scripts; no NOTES/meta.

## Next
Find whether an elevator can start mid-path (types/), else rethink the path; tighten the scripts; add gems, shortcuts, recovery.mjs, NOTES.md, meta.json.

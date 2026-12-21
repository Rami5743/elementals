# Hop Scotch: resume notes

## Design
Fire + Air, motor on. A hop ferry (loop lift wired inverted to a plate band at rider height, so it runs only while nobody aboard stands) has one stretch of that band, X, also wired to the far gate: standing at X parks the ferry and opens the gate at once, so the open gate is never reachable by ferry, only by Air's glide off the parked deck, and Fire (who cannot glide) must be the one who parks. The level opens with a crate already parked at X (gate open, ferry out of Fire's reach): Air glides out to it and has to push the stand-in off, shutting the gate, then fetch Fire on the ferry; Fire parks at X, Air glides through and holds the gate from the far side with a turbine, Fire hops the rest of the way.

Planned layout: near bank high (4 tiles above the deck) with a one-tile slot at its lip (Air passes, a stack cannot); trench under the lane with a survivable floor and a climb shaft back to the near bank; ferry path [[15,14],[8,14],[20,14]] so it starts at X; gate G2 at x24, far bank x25+, turbine T and exits there.

## What passes
`check`: no problems, solved in 16.1 s. Ferry path is now [15,8,20,15] (it rests at X between laps). Fire disembarks by standing near the far end and jumping the last gap through the held gate.

## What fails
Too short (16.1 s < 20 s floor). No gems, no shortcut scripts, no recovery.mjs, no NOTES/meta yet.

## Next
Add a real second phase (candidates: Fire-specific job; teaching beat), gems via tools/gem-spots.mjs, shortcut scripts (Air parks and glides herself; stack glide; doorstop at the gate), recovery.mjs.

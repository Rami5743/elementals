# Valve — resume notes

## Design
Water + Air, motor off. A breeze drop shaft whose foot is a one-tile well of water with an inverted plate: whatever sits in the well stills the wind, so Air comes down only onto a sitter (Water first, then the crate dropped from the gallery for good) and Water goes up only on Air's head. Full design in NOTES.md.

## What passes
level.json validates; solution runs to tick ~1700: sit, drop, ride up, douse all work.

## What fails
check: "air timed out waiting for the crate to fall into the well at tick 1740 (at 6.19)"

## Next
Trace Air in the gallery after the flames go (she ends at x=6 instead of behind the crate).

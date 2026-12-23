# Blink — resume notes

## Design
A crawl one tile high is floored by two water pools on Water's one freeze pad, one of them
inverted, so it is all ice only in the 2.5 s after Water steps on or off the pad, and stays ice
only while she keeps stepping (on, off, on…) faster than that. Fire and Air need the crawl several
times while Water also has to be elsewhere; the pad sits where every visit costs her a position.

## What passes
Design only (probe: both pools frozen for `duration` after every change of the pad; re-stepping
inside the grace keeps both frozen).

## What fails
No level.json yet.

## Next
Write the generator, lay out the rooms, then solution.mjs.

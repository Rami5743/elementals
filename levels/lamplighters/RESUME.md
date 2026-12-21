# Lamplighters: resume notes

## Design (two sentences)
Three storeys stacked; each floor hatch is held open by either of two element posts (top: Air's turbine or Water's water seat; middle: Earth's heavy plate on a step or a second turbine for Air), and both torches that relieve the hatches for good hang at the bottom two bodies high. Only Earth can push the stone under a torch as the second rung, so the bottom pair must be Fire and Earth, which forces the roster upside down from the posts that look natural (Water holds the top, Air the middle); a 2.0 gale back up lets light players recover from a wrong roster.

(First idea, a 4-player kissing gate, was dropped: it soft-locks whenever Earth crosses without Air.)

## What passes
level.json validates; solution runs through both hatch drops and the stone push.

## What fails
`fire did not light the middle torch` (pedestal at x=30: Fire on Earth on the stone).

## Next
Trace the pedestal at x=30 (--trace 10 near the end), fix hopOnto/torch alignment.

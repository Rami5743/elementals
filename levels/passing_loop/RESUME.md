# Passing Loop: resume notes

## Design
Fire + Water + Air. Water's seat (a plate at the far end of her own pool) is the only thing that opens the sludge-sill gate east, so she can only leave it by floating the one crate onto it, and the crate is in a sealed loft that Air reaches only by carrying Fire up a breeze to melt its ice. Next version: the breeze and loft move east of the gate, so Water must first sit herself to let Fire and Air through, and the crate has to come back west to her pool.

## What passes
Current level.json + solution.mjs win in 13.7 s (debug run); not yet through `check`.

## What fails
Too short (13.7 s). Earlier drafts dropped: seesaw tie (= campaign Ballast); freezepad points (Water shuffling on the pad keeps both pools frozen at any grace above ~10 ticks, and a short grace kills a crossing partner).

## Next
Generator v6 (breeze/loft east of the gate, crate pushed west to the chute over the pool), then check, gems, shortcuts, recovery.mjs.

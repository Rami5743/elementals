# Passing Loop: resume notes

## Design
Fire + Water + Air. Water's seat (a plate at the far end of her own pool) is the only thing that opens the sludge-sill gate east, so she can only leave it by floating the one crate onto it, and the crate is in a sealed loft that Air reaches only by carrying Fire up a breeze to melt its ice. Next version: the breeze and loft move east of the gate, so Water must first sit herself to let Fire and Air through, and the crate has to come back west to her pool.

## What passes
`node kit.mjs check passing_loop`: no problems, solved in 17.5 s (v6: breeze and loft east of the gate, Water sits first, then floats the crate in).

## What fails
Too short (17.5 s, floor 20, aim 30). No gems, shortcuts or recovery.mjs yet. Earlier drafts dropped: seesaw tie (= campaign Ballast); freezepad points (Water shuffling on the pad keeps both pools frozen at any grace above ~10 ticks, and a short grace kills a crossing partner).

## Next
Add a real phase (see NOTES), then gems via tools/gem-spots.mjs, shortcuts, recovery.mjs.

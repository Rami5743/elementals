# Headcount — resume

## Design
Four rooms in a row joined by three exact-count gates (an ordinary door at k keys beside an inverted door that shuts at k+1, k = 1, 2, 1), each counting the keys in the two rooms beside it; every element owns one kind of key (Water a seat in a cellar over her own water, Air a turbine, Earth a heavy plate, Fire a torch that never goes out) plus two light plates anyone holds. The party ferries itself through by stepping on and OFF keys: an extra key shuts a gate as surely as a missing one, and Fire's torch in the exit hall is the permanent key that lets the last ones home.

## What passes
Abstract solver (scratchpad countlock/search.mjs): best solution 23 steps, no dead states, each element's key necessary.

## What fails
level.json validates (4 rooms, 3 exact-count gates over 1-deep pits). Solution is still the starter: "solution.mjs has no scripts for this group".

## Next
Write the plain-scripts solution following the solver path (generator: scratchpad headcount/gen.mjs).

# Headcount — resume

## Design
Rooms in a row joined by exact-count gates (an ordinary door at k keys beside an inverted door that shuts at k+1), each counting only the keys in the two rooms beside it; every element owns one kind of key (Water a seat in a cellar over her own water, Air a turbine, Earth a heavy plate, Fire a torch that never goes out) plus light plates anyone holds. The party ferries itself through by stepping on and OFF keys, and Fire's torch in the exit hall is the permanent key that lets the last ones home.

## What passes
4-room version (k = 1,2,1): check passes, 27.2 s, 4/4 gems, no problems, no warnings. Par 3300.

## What fails
Under 30 s (27.2): needs the length line in NOTES. Shortcuts (2) and recovery.mjs (3 cases) pass. NOTES/meta/hints not written; novelty, build, catalog not run.

## Next
Try a 5-room layout from the solver (scratchpad countlock/search.mjs) for a further real phase; move torch away from gate 3; gems; hold-open shortcuts.

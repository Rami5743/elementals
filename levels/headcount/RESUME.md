# Headcount — resume

## Design
Four rooms in a row joined by three exact-count gates (exactly 1, 2, 1: an ordinary door at k keys beside an inverted door that shuts at k+1), each counting only the keys in the two rooms beside it; every element owns one kind of key (Water a cellar seat over her own water, Air a turbine, Earth a heavy plate, Fire a torch that never goes out) plus two light plates. The party carries its count from room to room by stepping on and OFF keys, and the torch is the one key nobody has to stand on, which lets the last two home.

## What passes
check: no problems, no warnings, 27.2 s, 4/4 gems, par 3300; shortcuts (gate-1 head-hold, no torch) fail as they should; recovery.mjs 3/3; novelty PASS (new here); audit --fast ok; build + catalog run. NOTES.md written, with the length line (fifth room tried: more of the same shuffle).

## What fails
Nothing. Risk to flag: the campaign's Quorum (l54) is also an exact-count level at 4p; the kinship section argues the difference (local counting, the party carries its count, per-element keys, a key nobody stands on).

## Next
Done unless review asks for changes. Generator: scratchpad headcount/gen.mjs; solver: scratchpad countlock/search.mjs.

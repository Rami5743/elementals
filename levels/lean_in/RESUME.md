# Lean In: resume notes (3p Fire+Earth+Air, motor ON, order 423)

## Design
A portcullis is held open from upstairs: a player standing at the lip of a ledge halfway up its slot,
leaning a few pixels into it, stops the closing door on their head and the doorway below stays open
(the floor can't hold it, because each slot drops into a lower room). Earth keeps the first door's
heavy plate and can never follow, so Fire leans in from a lava lip (which also raises the second
door), and Air leans into the second door from a mist lip before Fire lets go.

## What passes
check: no problems; solved in 21.4 s (1283 ticks), par 45 s, 3/3 gems, no deaths; four shortcuts
fail for the blocked reason. recovery.mjs: 4/4 mistakes recovered, nobody dead. novelty: PASS
(invented) on door-held-from-upstairs (added to tools/ideas.mjs). audit --fast: lean_in ok.
NOTES.md written, with the length line. Lean bands measured: Fire centre 11.78-12.16, Air 27.88-28.28.

## What fails
Nothing.

## Next
Finished once tools/build.mjs and tools/catalog.mjs are committed.

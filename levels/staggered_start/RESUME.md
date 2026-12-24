# RESUME — staggered_start

## Design
Water + Air, motor on. Two stones (with two crates as spacers) ride one slow belt that Air's turbine
runs forward; gate B (plate far down the belt) comes before gate A (plate near home) on the road, so
Water must hold the trailing stone back with her seat-brake until the lead stone is well ahead.

## Passes
`kit.mjs check` passes: solved in 16.4 s, no problems (two ? notes on head-held gates, harmless: the
first opening of A after B is always the trailing stone's). Water's release window 150..290 ticks
after Air's spin (2.3 s). Crate spacers make the reset safe (door rests at 28 px, stone is 30 px).

## Fails
Too short (16.4 s < 20). No gems, no NOTES final, no recovery.mjs, no shortcuts, no meta.json.

## Next
Add a real second phase for length; gems via tools/gem-spots.mjs; shortcuts (release together, one
stone only); recovery.mjs (wrong order start, T left east of brake, fall back through the lid).
Generator: scratchpad gen.mjs (copy kept in git history of this file's commits? no: regenerate by hand).

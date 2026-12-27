# RESUME: Turn of the Watch (3p, motor OFF, order 504)

## Design
Every gate is held by whoever stands in a pit three tiles deep (deeper than Fire or Water jump), and the only way out of a pit is over the head of the one who drops in to take the post, so posts change hands and never empty. Fire, Water and Air plus one crate: Air alone jumps out by herself (dropping the post), a pit floored with Water's water takes only Water as keeper and only the floating crate as her relief.

## What passes
level.json validates (Air's exit on mist accepted). Abstract model (scratchpad search) finds an 18-move solution with no dead states.

## What fails
solution: fire timed out waiting for Fire to land in the lava cell (at 33.44) - probably `grounded` reads 0 on a liquid surface.

## Next
Trace Fire in the lava cell; fix the inCell test; get the first full run.

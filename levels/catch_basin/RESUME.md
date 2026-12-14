# Catch Basin — resume notes

## Design
A runaway stone skims any pool and drops to the sump unless the pool's own element stands in its
way; then it stops in front of them and floats for good. Earth pushes stones off a central hill
through gates Air opens: one must miss on purpose (floating in the right sump it holds Water's door),
two are caught by Fire on the left, one by Water on the right, Air's hoist brings the key back as the
fourth; Fire and Water then swap sides over each other's islands.

## What passes
- Commit fdff5b0: single-sump version, `check` no problems, solved in 43.1 s.

## What fails
- Working revision (this commit): hill split by a one-tile hump into two closed stone loops (each side
  its own sump + hoist), so no pool can be overfilled and every miss comes back. Scripts not yet
  adapted: `air could not reach x=19 (at 20.31) by tick 1547`.

## Next
Adapt scripts to hump (Air on the hump at x=19, Earth hops it), then gems, shortcuts, recovery, NOTES.

# Porter: resume notes

**Design in two sentences.** Fire + Air, no Earth: nobody can push the rolling stone, and Air can only
take it by being the brake on a slope (it rests over Air's shoulder and leaves with Air's jump), while
Fire in the same place parks it on the heavy plate that runs the fan. Air carries the stone up only so
it can roll back down to Fire, rides the fan to a timed button, then takes the stone from the pocket
against the clock and carries it up the stairs to the scale.

Idea key coined: `brake-is-the-pickup` (in tools/ideas.mjs). Order 161. Motor on (one timed run).

## Status (finished)
- `node kit.mjs check porter`: No problems. Solved in 25.5 s, par 100 s, 3/3 gems, both co-op checks,
  two shortcut proofs fail for the intended reasons.
- `node tools/novelty.mjs porter`: PASS (invented).
- NOTES.md written; build and catalog regenerated.

## Measured while building (useful next time)
- Air picks up a braked stone only on a slope tile; on flat ground the stone touches Air's side and
  stays behind.
- A carried stone that is blocked blocks Air too (walking uphill into a lintel or a tunnel wedges
  both). It can be shed only where it trails behind Air: walking down, stone squared on Air's head by
  the wall at the slope's top, lintel tile at (8,8) over a '\' slope at (x, x+3).
- On flat ground walking right, a one-tile-high roof sheds a trailing stone into the column before it.

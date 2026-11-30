# four_corners — resume notes

**Design (draft, before JSON):** Plates sense overlap and stop 2 px short of each tile edge, so a body
standing on something 28 px tall (a crate, or Air) pokes 4 px down into the row below its feet's row
and straddles the horizontal join of two plate rows; at the corner of a 2x2 block of plates it holds
four keys at once, while anything standing on a 30 px base (a boulder, Fire, Water, Earth) leaves the
lower row untouched. A 4-player vault whose locks count keys (required: n) is opened by finding who can
be a corner (crate-riders and Air-riders) and who can only be one key, with the one crate wanted at two
corners and a seam that needs precise positioning (motor ON: the corner stance is the precision moment).

- Status: design only; probing plate overlap geometry next (scratchpad four_corners/probe.mjs).
- Passes: nothing yet.
- Next: probe whether a player on a crate / on Air presses a plate in the row below its body.

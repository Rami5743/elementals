# RESUME — Casting Vote relayout

Design: wind moved to x15-16 (right of the rope, foot in a 1-deep dip); Water's pool moved to x10 at the
end of a dead end left of the rope's foot, with a dry tile x11 between pool and rope foot. Crate starts
upstairs at x13 (between the near well x12 and the wind mouth); Fire lands at x14 and pushes it left into
the well; Air glides to x10-11 and steps onto the stack from the left. At the bottom Fire pushes the crate
left along x11 into the pool.

Bottom room lowered two rows (floor surface row 19): every shaft is 8 tiles, because a boost (Earth on
Water on Fire, Earth jumping 15 ticks after them) reaches 7.1 tiles and DID climb a 6-tile shaft. Wind foot is
level floor (no dip), so a crate pushed right off the rope's foot stays recoverable. Rope range 6.

Passes: `node kit.mjs check casting_vote` — no problems, 35.0 s; recovery.mjs 5/5 won (incl. Air before Fire,
and Air pushing the crate toward the wind).
Not done: NOTES.md, novelty, audit, build, catalog.
Next: NOTES, then publish steps; delete HOLD.md + RESUME.md in the final commit.

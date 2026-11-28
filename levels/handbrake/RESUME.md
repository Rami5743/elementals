# Handbrake — resume notes

**Design (two sentences).** A rope lift (pulley: pit pan A at the hall, riders' pan B in an alcove
rising to the loft) needs the stone on A to lift Earth, but only Earth can push the stone and the
rope moves the instant it is loaded, so Earth must set the brake (a door at pan A's own row: with it
shut, whatever is on A stands on the door), load the stone, board B, and have Air, already in the loft, spin the turbine that lets the brake go. The stone ends in the cellar after
every ride: it is first spent sending Fire + Air up, then Earth fetches it back on the goods lift,
which only runs once Fire has gone down the chute and lit the cellar torch.

Group: Fire + Earth + Air, motor off. Order 261. Generator: levels/handbrake/gen.mjs.

Engine facts learned: platforms pass through doors and only their riders are blocked; going down,
a platform leaves a blocked rider behind, so a braked loaded rope shudders 1 px (hence B's alcove
one tile below the hall floor). A descending lift pushes bodies through a one-way grating and jams
on them, so the cellar bottom stops are floored with never-opening doors instead.

Status: `check` passes (54.2 s, no problems), three shortcuts proved closed, novelty PASS (invented).
Next: NOTES.md, build.mjs, catalog.mjs, final commit.

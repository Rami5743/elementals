# Handbrake — resume notes

**Design (two sentences).** A rope lift (pulley: pit pan A at the hall, riders' pan B rising to the
loft) needs the stone on A to lift Earth, but only Earth can push the stone and the rope moves the
instant it is loaded, so Earth must set the brake (a door clamped under pan A), load the stone, board
B, and have somebody already in the loft let the brake go. The stone ends in the cellar after every
ride, so it is first spent sending Fire/Water + Air up, then Earth fetches it back on the goods lift.

Group: Fire/Water + Earth + Air, motor off. Order 261. Generator: scratchpad gen.mjs (copied into
this folder as gen.mjs at the finish).

Status: level.json validates; solution runs into phase 2.
Failing: `earth timed out waiting for the goods lift at the cellar` (goods lift y check).
Next: trace goods lift state, fix the wait predicates, continue.

# Wind Cap — resume notes

**Design (two sentences).** Both updrafts are wired, inverted, to one plate hung just above a
one-way shelf in the main shaft, so a rider is lifted only until its head reaches the plate (and
never onto the shelf), while anybody *standing* on the shelf stills every draught in the level and
opens the gate to the turbine. Earth gets onto the shelf only by jumping off Air's head at the top
of a ride, Air can come down only while Earth stands in the cap, and Air can go up only while Earth
does not: so Earth has to give the cap up to let Air fly, then take it back to open the gate and let
Air down.

- Group: Earth + Air, motor off. Order 160. Core idea key (coined): `cap-plate-stills-its-own-draught`.
- Probed (scratchpad): a plate hung in a 1.54 fan, wired inverted, holds a lone Air with its head
  bobbing 0.7–1.1 tiles under the plate's row, and Air carrying Earth with Earth's head 0.7–2.0 under
  it. Neither ever gets its feet above the row under the plate, so a shelf there is reached only by
  Earth's jump from Air's head.

## Layout plan
- Bottom hall rows 17–19 (floor 20). Spawns ~x16–17. Air exit bottom right (x36).
- Main shaft x19–20, fan 1.54 rows 9–19, invert, inputs [cap, brake]. Shelf `=` row 8 x19–20,
  cap plate row 7 x19–20.
- Second updraft F2 at x8 (0.9, Air only), rows 9–19 plus 5–7 above a `=` lid at row 8; same inputs.
- Upper hall rows 5–7 (floor 8, roof 4), x3–36. Earth exit x3 behind GE (x5, latched by turbine).
  GT (x27) opens only while the cap is pressed; turbine and Air gem beyond it.
- Brake: heavy plate in the bottom hall right of the shaft foot (Earth stills the draughts from below,
  to rescue an Air stranded up top; does NOT open GT).

## Status
- DONE: `check` No problems (35.8 s, 4/4 gems, four shortcut proofs fail for the right reason);
  novelty PASS (invented) on `cap-plate-stills-its-own-draught`; NOTES.md, meta.json written;
  the stranded-Air recovery via the brake was verified with a temporary script (42.7 s).
- Note for edits: the Earth jump off Air's head steers left onto the hall floor; jumping straight up
  can bounce on Air's head (Air pokes up through the shelf once Earth leaves the plate).

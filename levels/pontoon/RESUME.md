# Pontoon — resume notes

**Design (two sentences).** A crate and a stone float in a one-tile-high canal under the hall, and a
float only moves for someone standing in the liquid beside it: in the lava dock only Fire moves the
crate, in thawed water only Water, and the stone only moves for Earth on ice, which exists only while
Water stands on the freeze pad beyond the upper door. Fire floats the crate out of its lava onto the
plate that opens the upper door so Water and Earth can cross, then (on the ice Water now makes) has to
shove that same crate back into the lava, shutting the door on itself, so that Earth can push the
stone onto the tile the crate vacated, which opens the exits and takes over the crate's job of holding
the door. Group: Fire + Water + Earth (3p, motor off), order 262.

Coined idea key: `float-moves-only-for-its-wader`.

## Probed facts (scratchpad probes, kit sim)
- Water standing in a pool pushes a floating crate; nobody but Earth moves a boulder; floats cannot
  pass each other; Earth dies in a thawed pool, walks a frozen one and pushes the boulder on it.
- Floats sit flush on a flush bank and can be pushed out onto it.
- Only freeze pads may target pools (validator).

## Layout plan
- Upper hall rows 13-16, floor row 17 with `=` hatches at x=2 (lava dock), 9 (west), 22 (east).
- Canal body row 18, liquids row 19: lava x1-6, water x7-24 (pool, duration 120).
- G upper door x=18 (sludge under it), D exit door x=31 (sludge under it), exits 33/35/37.
- Plates in canal row 18: L light x7 -> G,S; Lh heavy x6 -> G; H heavy x6-7 -> D; R light x8-10 -> S.
- S sluice door x=11 in the canal, invert (open only while L and R are empty).
- Crate x3 (in lava), boulder x15, freeze pad x26 in the east hall.

## Status
- Design done; generator next (scratchpad gen.mjs).
- level.json validates (milestone 2); solution.mjs runs (milestone 3). Fixing sludge hops at the doors.
- `check` passes with No problems (25.3 s). Next: lengthen to 30 s+, shortcuts, NOTES, meta, novelty.

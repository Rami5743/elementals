# Pontoon — resume notes

**Design (two sentences).** A crate and a stone float in a one-tile-high canal, and a float only
moves for someone standing in the liquid beside it: in the lava dock only Fire, in thawed water only
Water, and the stone only for Earth on ice, which exists only while Water stands on the freeze pad
beyond the gate. Fire floats the crate out of its lava onto the key so Water and Earth can cross,
then on the ice shoves that same crate back into the lava, shutting the gate on itself, so Earth can
push the stone onto the berth, which opens the exits and holds the gate in the crate's place.

Group: Fire + Water + Earth (3p, motor off), order 262. Coined idea: `float-moves-only-for-its-wader`.

## Probed facts (scratchpad probes, kit sim)
- Water standing in a pool pushes a floating crate; nobody but Earth moves a boulder; floats cannot
  pass each other; Earth dies in a thawed pool, walks a frozen one and pushes the boulder on it.
- Floats sit flush on a flush bank and can be pushed out onto it.
- Only freeze pads may target pools (validator).

## Status: finished
- `node kit.mjs check pontoon`: No problems, solved in 32.1 s, 3/3 gems, five shortcuts fail.
- `node tools/novelty.mjs pontoon`: PASS (invented).
- NOTES.md, meta.json, ideas.mjs key written; build.mjs and catalog.mjs run.
- Known and documented: one deliberate wrong push (crate floated east past the key on the ice)
  jams the level; the last hint warns about it.
- The generator lives in the session scratchpad (gen.mjs); level.json is its output.

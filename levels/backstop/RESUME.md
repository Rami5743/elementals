# Backstop: resume notes

**Design (two sentences).** A belt runs only while a plate on its own surface is pressed, so it
carries off whatever presses it: the only thing that holds the plate (and the gate to the loft wired
to it) is a body or crate jammed against the shut little door at the belt's end, and opening that door
sweeps the jam through. Fire jams it first and is released forward into the far room by Water's lever
(which shuts the gate behind Water), fetches the crate round the circuit, and Water must shut the door
again so the crate can be the jam that lets Fire up to the loft.

- Generator: scratchpad gen.mjs (if lost, level.json is the source of truth).
- Passes: check = No problems, 33.5 s, 2/2 gems, 4 shortcuts fail for the right reasons.
- Layout change: room lift (x=22..23) rises while anything is aboard (plate column), so a crate
  shoved into its shaft rides back up by itself; updraft at x=29..30 is Fire's way up if the crate
  ever parks the lift at the top (soft-lock fix).
- Still to do: probe crate recovery from the room, NOTES.md, meta.json, ideas.mjs key, novelty,
  build, catalog. Delete levels/zz_probe before the final commit.

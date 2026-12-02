# RESUME — die_press (4p, motor off) — UNFINISHED

Design: a stone has to go down three storeys, and the only thing that moves it down is a door closing on it
(a closing door stamps an object through the one-way floor in its doorway); each press is held open by a
keeper (Fire's plate in the top hall, Air hovering on a turbine in the middle, Water's plate below), so the
stamp is the keeper letting go, and every keeper is stranded on its storey until the stone, home on a heavy
plate (`anvil`) in the vault, holds every press open for good (and the exit-room door, which Earth standing
on the anvil cannot hold for himself, so the stone is required).

Generator: scratchpad `die_press/gen.mjs` (not in the repo; the level.json here is its output and can be
edited directly). Presses are one-tile doors (h=1) sitting directly on the `=` tile, as in grate_register.

What passes: level.json validates; spawns safe; Fire keeps press1, Air and Water drop through press1, Air
hovers on the turbine (press2 opens), Water drops through press2 to the bottom hall and stands on p3, Earth
pushes the stone into press1's doorway (stone at x=37 on the `=` at row 6).

What fails (exact): `earth timed out waiting for stamp 1 at tick 1361 (at 36.63)`. When Fire steps off p1,
press1 (x37 y5 h1) closes (on0) but the stone stays at x37.0 y5.1 on top of the grating: it is NOT pushed
through. Swapping the boulder for a crate gives the same result. Tried h=3 and h=4 doors first (they rest on
the stone, as documented). So the "closing door pushes an object through a one-way tile" behaviour does not
happen in this geometry; grate_register's stone sits on a hoist platform at the grating row, which may be
what makes its press work.

Next thing to try: a direct probe (buildWorld/createState/stepGame) of a 1-tile door closing on a crate and
on a boulder resting on `=`, varying: door y one row above vs. overlapping the `=` row; object resting on a
platform at the `=` row instead of on the tile. If no geometry stamps, the core idea is dead and the level
needs a different spine. NOTES.md, meta.json, the coined idea in tools/ideas.mjs and shortcut scripts are
not written yet.

Status 18:2x: check PASSES (64.3 s, 4/4 gems, all four necessary). Fix was: Earth must step clear of the press column (a body overlapping it is a doorstop), and the anvil moved to the vault wall. Still to do: early-drop recovery (Earth dropping ahead of the stone strands it), shortcut scripts, NOTES, meta, ideas key, build+catalog.

# RESUME — Lock Flight (3p, motor off) — work in progress

**State:** five-gate level built; `node kit.mjs check lock_flight` passes (32.1 s, 3/3 gems).
Still to do: shortcut scripts, NOTES.md, meta.json, coin the idea in tools/ideas.mjs, novelty,
build + catalog, delete this file.

**Design.** Coin `exact-count-band`: each gate is two doors in the *same* doorway on the same
five plates, one opening at k held plates (`required: k`), the other inverted at k+1
(`required: k+1, invert`), so the gate is open for exactly k. Five gates 2, 1, 2, 1, 2. Plates:
foot = heavy (Earth) + water-pool alcove (Water); last chamber = lava pit under a grating
(Fire, the keeper); top = heavy (Earth) + water-pool alcove (Water). Sludge under each doorway
so nobody holds a gate with their body. Forced order: Fire up to the pit (Water steps off/on
below), Water up (Fire steps off/on), Earth up, Fire home last.

Generator: session scratchpad `lock_flight/gen.mjs`; abstract model `exact/bfs3.mjs`.

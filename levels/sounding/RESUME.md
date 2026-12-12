# Sounding — resume

**Design.** One rope: Fire's dial pan (own weight 1) over a well with a shallow lava step (depth 4) and a deep one (depth 7), Air's cage in a shaft with two crate slots at heights 4 and 7. Air plus a crate bring the cage down, Fire's lava halts it at the slot matching his depth (deeper = higher), tipping the crate in sends Air back up; the second crate is penned until a slot is filled, and both exits need both slots.

**Passes.** `node kit.mjs check sounding`: No problems, solved in 19.3 s (no gems yet). Slot lids keyed to plates over Fire's lava steps block the pass-by tip (probed: holding right while the cage rides past no longer gets a crate in). Range 12, steps at depths 4 and 8.

**Fails.** Nothing in check. Still plain scripts; no gems, shortcuts, recovery.mjs, NOTES.md, meta.json.

**Next.** Add a real extra phase or lengthen honestly (gems with tools/gem-spots.mjs), convert to companions, write shortcut scripts (pass-by tip, Air holding a plate, Fire on the deep column first), recovery.mjs.

# Sounding — resume

**Design.** One rope: Fire's dial pan (own weight 1) over a well with a shallow lava step (depth 4) and a deep one (depth 7), Air's cage in a shaft with two crate slots at heights 4 and 7. Air plus a crate bring the cage down, Fire's lava halts it at the slot matching his depth (deeper = higher), tipping the crate in sends Air back up; the second crate is penned until a slot is filled, and both exits need both slots.

**Passes.** `node kit.mjs check sounding`: No problems. Solved in 16.6 s, no gems yet, both idle tests pass. Plain scripts (not companions yet).

**Fails.** Nothing in check, but 16.6 s is under the 20 s floor; no gems, no shortcut scripts, no recovery.mjs, no NOTES.md yet.

**Next.** Add a real extra phase or lengthen honestly (gems with tools/gem-spots.mjs), convert to companions, write shortcut scripts (pass-by tip, Air holding a plate, Fire on the deep column first), recovery.mjs.

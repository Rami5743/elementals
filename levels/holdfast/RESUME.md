# Holdfast — resume notes (4p, motor off, order 360)

**Design in two sentences.** Each lift has a plate at its own top stop, so whatever it carries up
holds it there: the hoist holds only for Earth riding the stone, the cage rises only when the hoist
arrives held and then stays up (holding the hoist and half the vault door) while anyone stands on
it. Air starts the hoist from a turbine it reaches only on a Fire+Water tower on the cage; Earth
rides up alone first, loads the stone at the top and sits on it to fire the cascade, then throws the
stone back down onto the key so the vault door lets him in, while the last one on the cage waits.

## Status: finished
- `node kit.mjs check holdfast`: No problems. Solved in 22.4 s, par 80 s. Four shortcuts fail.
- `node tools/novelty.mjs holdfast`: PASS (invented), key `cargo-seals-its-own-lift` (added to tools/ideas.mjs).
- NOTES.md written. build.mjs and catalog.mjs run.

## Tools (scratchpad, not in the repo)
- holdfast-gen.mjs writes level.json; holdfast-search.mjs is the abstract state search
  (`{"hg":true,"hgpush":true,"hole2":true,"s0":"U"}`: 0 dead of 2765, 14 steps, all four needed).

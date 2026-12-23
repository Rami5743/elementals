# RESUME — long_fuse

## Design
A crate on an always-running slow belt is a fuse for the exit gate: it opens the gate only while it
rides over plate `match`. The same crate is the only key to the gale from below, so the last one
(Fire) frees it once Air keeps the wind on from the turbine, and Water crosses first to freeze the pool.

## Passes
level.json validates; `check` passes: solved in 19.9 s, co-op checks pass. No gems, no shortcuts yet.

## Fails
Too short (19.9 s, needs >= 20 and aims at 30). No gems. No shortcut scripts, no recovery.mjs.

## Next
Measure the fuse window (latest arrival at x=30). Add a phase beyond the core (aim 30 s). Gems via
tools/gem-spots.mjs. Shortcuts: Water last, Air last, head under the gate, players in the gust.
Generator lives in the scratchpad: long_fuse/gen.mjs (tiles are reproducible from level.json anyway).

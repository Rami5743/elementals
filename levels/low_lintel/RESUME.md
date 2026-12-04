# RESUME — Low Lintel (3p, Water+Earth+Air, motor off, order 286)

Design: a door held open by a body comes down onto it and stays at that body's height, and it only
ever comes down, so the crate (28 px) under the lintel lets only Air (28 px) follow it. The crate holds
the lintel's plate, Water must keep the lake frozen from beyond the lintel, so Earth is the doorstop and
Air brings the crate last; the stone and crate then hold the two plates of the exit gate.
Idea key to coin: `door-sinks-to-the-shortest`.

Passes: level.json valid; scripts reach the exit gate.
Fails: water died at tick 1226 jumping the sludge sill under the gate (runJump).
Next: fix the sill jump, then shortcuts, NOTES.md, meta.json, ideas.mjs, novelty, build, catalog.

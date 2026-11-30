# RESUME — Clearance (2p, motor off, order 166)

State: level built and solved (`check` passes, 42.7 s). Generator lives in the agent scratchpad
(clearance/gen.mjs); level.json is its output.

Design: a powered lift (lever in the hall) carries a crate that never leaves the shaft column; it
rises until the top of its load meets the roof, so the load's height decides which plates hung in
the shaft (rows 4, 5, 6) it holds. Two hatch doors (rows 4, 5) lower the roof, worked by levers
behind a water lane (gate needs p4+p5) and a lava lane (gate needs p5+p6+lever1). Exit gate needs
p6+lever2: the crate alone, under the twice-lowered roof.

Todo: shortcut scripts, NOTES.md, meta.json + idea `roof-reads-the-load-height` in tools/ideas.mjs,
novelty, par, build + catalog, final commit (delete this file).

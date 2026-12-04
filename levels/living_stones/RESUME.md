# Living Stones — resume

Design: Fire, Water or Air bobbing at the top of a strength-2 draught beside a bank is the only
stepping stone over a sludge moat nobody can jump, but only Air's hover bears Earth (Fire or Water
sink under him); draught 2 needs Earth on the keel plate AND someone on the far plate (required 2),
so the far-plate holder and the stones have to swap: Air holds, Water floats, Fire rides; Fire takes
the plate, Air floats, Water rides.

Passes: level.json validates; scripts run through Earth's boulder, Earth riding Air over moat 1,
Fire riding Water over moat 2, Fire taking the far plate from Air (to tick ~1000).
Fails: `air died at tick 1039 (x=26.00, y=17.13)` — Air's jump back from the far plate into draught 2
(jump(c, -1, steerUntil 24.5)) drops short into the moat.
Next: make Air glide/steer into column 24 properly (hover helper while airborne), then Water rides
Air, then shortcuts (Air glides Earth over moat 1; Earth on Water's head; one plate only), NOTES.md,
meta.json, ideas.mjs key `hoverer-is-the-stepping-stone`, novelty, build, catalog.

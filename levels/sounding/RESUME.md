# Sounding — resume

**Design.** One rope: Fire's pan (own weight 1) sinks into a well with a shallow lava step (depth 4) and a deep one (depth 10), and his lava stops the rope where it catches him, so Air's cage opposite stops at the slot matching his depth (deeper = higher). The lower slot opens only once the upper one is full, so crate 1 goes high first, and Fire must climb out and come round to the shallow step for crate 2; each tip leaves Air lighter than the pan, so the cage carries her home.

**Passes.** `node kit.mjs check sounding`: No problems, solved in 23.0 s (par 45 s), 2/2 gems, both idle tests, two shortcut scripts fail for the right reasons. `node levels/sounding/recovery.mjs`: 6/6 mistakes recover with no death. `node tools/novelty.mjs sounding`: PASS (invented), coined `deeper-catch-stops-the-cage-higher`. `tools/audit.mjs --fast`: ok. Build and catalog regenerated.

**Fails.** Nothing.

**Next.** Finished. Only player feedback would change it (the one rough edge: pressing on against a tipped crate stalls the cage under the slot's lip until Air steps back).

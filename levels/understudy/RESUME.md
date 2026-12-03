# Understudy: resume

**Design.** Four rooms in a row, three gates over sludge sills, each opened by plates hung over
pools (lava + water in the start room, mud in the third room); Water's plate opens the FIRST and
the LAST gate, so Water is the doorman and can only leave by leaving the one crate floating in her
pool in her place, and the crate starts at the far end, so it has to be carried back to the start
through gates the others hold open. Wiring: g1 = water; g2 = lava OR mud; g3 = water OR mud
(20-move shortest solution in the abstract model, no dead-end state, every player needed).

**Passes:** design only (abstract state search in scratchpad/proxy/bfs3.mjs).
**Fails:** nothing built yet.
**Next:** probe crate-in-flush-pool physics, write level.json via generator.

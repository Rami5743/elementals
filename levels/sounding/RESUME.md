# Sounding — resume

**Design.** One rope: Fire's dial pan (own weight 1) over a well with a shallow lava step (depth 4) and a deep one (depth 7), Air's cage in a shaft with two crate slots at heights 4 and 7; Air plus a crate bring the cage down, Fire's lava halts it at the slot matching his depth, and tipping the crate in sends Air back up. The second crate is penned until either slot is filled; Air's door needs both.

**Passes.** level.json validates (`node kit.mjs check sounding`: "level.json is valid", spawns safe).

**Fails.** The solution script is still the one-crate draft: `air timed out waiting for the ride up`.

**Next.** Rewrite solution.mjs for two crates: Fire waits on the shallow step, Air rides crate 1 down to slot 1, rides up, fetches crate 2, rides down, Fire steps onto the deep column, Air tips crate 2 into slot 2.

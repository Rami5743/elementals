# Thin Ice — resume notes

**Design in two sentences.** A floor of one-tile ice blocks under a one-tile roof is the only road
between the halls: a running pass costs each block 17 of the 20 ticks of Fire's touch that melt it
(measured, never reset), so Fire can cross it exactly once, can never stop or queue on it, and its
second pass drops the whole floor into the lava trench beneath. The bridge is therefore everyone's
road AND the boulder's grave (the heavy key is a plate in the trench): it has to carry everybody
who needs it before Fire takes it down on purpose, and the one left behind to drop the stone in
(Earth) has to be fetched by a machine the others run from the far side.

Invented idea key: `ice-takes-one-pass`. Other ideas: `single-file-stone`, `machine-strands-operator`
or `twist-sacrifice`. Motor: Fire's clear run over the ice (cannot stop), plus at most one timed ride.

## Status
- Probe done: running pass = melt 17/20 per one-tile block; second pass melts them all, Fire lands
  in lava unharmed; hopping (open headroom) spends ~0-12 per block.
- Scaffolded with `kit.mjs new`; level.json is still the template.

## Next
- Lay out the map with a generator in the scratchpad; settle Earth's return machine.

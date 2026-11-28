# RESUME — springboard (2p, Fire + Water, motor ON, order 158)

**Design in two sentences.** Every way up in this level is a shaft whose foot is a pool of one
element's liquid and whose lip is exactly four tiles up, which nobody reaches alone or from a
partner's head (3.63 tiles) but a *boost* does (the rider jumps 2–30 ticks after the carrier,
reaching 4–6.3 tiles) — so the liquid at the foot decides who is the springboard, and the
springboard is always left behind. The two shafts (lava: Fire throws Water; water: Water throws
Fire) feed one upper gallery whose machines must bring the stranded springboard up, and the order
of throws, plus a lever that has to be thrown back, is the puzzle.

Core idea key (coined): `boost-strands-the-springboard`.

## Status
- [x] design written (this file)
- [x] level.json validates (generator: scratchpad gen.mjs; map is reproduced by the layout below)
- [x] solution runs: check passes, 35.8 s, par 80 s; six shortcut scripts all fail for the right reason
- pool duration 720 (script needs ~500 from leaving the pad to Fire off the ice); in-shaft boost works for rider delay 1..24 ticks
- [ ] shortcut scripts, timing tune of the pool (D=600), NOTES.md, meta.json, novelty, build

## Measured
- probe: Water on Fire's head, both on flat floor; rider jump offset d (ticks after carrier):
  d<=0: 3.63 tiles (plain head-stand); d=2: 4.47; d=6..26: 5.3–6.3; d=30: 4.78.

## Next
Widen the map to the full 40 columns (+8 to everything right of x=13), retune pool duration,
then NOTES.md, meta.json, novelty, build, catalog.

# RESUME — springboard (2p, Fire + Water, motor ON, order 158)

**Design in two sentences.** Every way up is a one-wide shaft whose lip is four tiles above a
liquid foot, reachable only by a timed boost (the rider jumps 1–24 ticks after the springboard;
a plain head-jump reaches 3.63), so the liquid decides who is the springboard, and the springboard
always stays behind. Water must be first up the water shaft, so Fire has to stand on Water's pool,
frozen from a pad on the ground floor, and the two race the thaw (840 ticks) to boost Water up.

Core idea key (coined): `boost-strands-the-springboard`.

## Status: finished
- `node kit.mjs check springboard`: No problems. Solved in 45.3 s, par 90 s, 2/2 gems; seven
  shortcut scripts all fail for the intended reason.
- `node tools/novelty.mjs springboard`: PASS (invented).
- NOTES.md, meta.json written; build.mjs and catalog.mjs run.

## Measured
- probe: Water on Fire's head on flat floor; rider jump offset d: d<=0 3.63 tiles; d=2 4.47;
  d=6..26 5.3–6.3; d=30 4.78. In the lava shaft the rider lands on the lip for d=1..24.
- the scripted race needs ~600 ticks from Water leaving the pad to Fire stepping off the ice.

## Next
Nothing. (The map generator lived in the scratchpad; level.json is the source of truth now.)

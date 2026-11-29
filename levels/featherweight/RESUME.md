# Featherweight — resume notes

**Design in two sentences.** Water + Earth + Air cross two identical-looking rope trapdoors, there
and back; each trapdoor (weight ½) holds a walker only while its partner platform (ballast 1, plus
whoever stands on it) weighs at least as much, and the partner lies behind you on rope 1 and ahead
of you on rope 2. So the order flips at every crossing: out E-W-A then A-W-E, Earth latches the exit
door on the far scale, back E-W-A then A-W-E, and every crossing is an exact balance only because
Air weighs half on a rope.

Core tag `trapdoor-held-by-the-other-side-of-the-party`; coined idea key
`rope-trapdoor-held-by-the-party` (in `tools/ideas.mjs`).

## Status (finished)
- [x] `node kit.mjs check featherweight`: No problems, solved in 34.1 s (par 100 s), 3/3 gems,
      four shortcuts fail for the intended reasons.
- [x] `node tools/novelty.mjs featherweight`: PASS (invented).
- [x] `node tools/audit.mjs --fast`: ok.
- [x] NOTES.md written; build and catalog regenerated.

## Next
Nothing. The generator lives in the session scratchpad, not in the repo.

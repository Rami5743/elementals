# Windage — resume notes

**Design (two sentences).** A pulley's counterweight platform lies at the foot of a gale in a sealed
pit, so Fire and Water (the counterweight) can get onto it only by dropping in from above and off
it only by being blown out, while Earth, whom no wind lifts, rides the other platform between the
bottom hall and the deck. The crate starts in the pit, so Fire and Water must first ride the gale
over and stand on Earth's lift (two of them: one only ties the crate) to fetch it down, then fly
home by the far updraft and drop back in (crate + Fire ties Earth, Water tips it); Earth latches
the heavy seal and rides back down only once they are blown out of the pit and have landed.

Group: Fire + Water + Earth. Motor off. order 265. Idea key (invented, added to tools/ideas.mjs):
`counterweight-leaves-only-by-the-wind`; core `the-counterweight-can-only-leave-the-scale-by-the-wind`.

## Status
- `node kit.mjs check windage`: No problems. Solved in 51.8 s (par 120 s), 3/3 gems, every
  player essential, 3 shortcuts scripted and failing for the right reasons.
- `node tools/novelty.mjs windage`: PASS (invented).
- `node tools/audit.mjs --fast`: windage ok.
- NOTES.md and meta.json written.
- History: v1 was a seesaw; abandoned because a plank forgets airborne riders, so Earth could pump
  its own pan up by jumping. v2 is a pulley (the rope keeps counting a jumper).

## Next
- build.mjs and catalog.mjs run; everything committed and pushed. Done.
- Generator: scratchpad windage/gen.mjs (not in the repo).

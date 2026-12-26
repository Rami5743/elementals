# Heavy Return — resume notes

## Design
A gale lifts Fire, Water and Air to the loft but never Earth, and the stone pulls 3 on its rope, more than all three lights together (2.5): so Earth must first ride up on rope 1 on the lights' weight, then ride rope 2's pan back DOWN with two lights as the stone's counterweight. The hatch over the exit pit latches only with the stone at the top of its shaft AND Earth at the foot of the other; one light stepping off at the foot lets the stone pull Earth back up.

## What passes
`node kit.mjs check heavy_return`: no problems (28.5 s, par 50 s, 4/4 gems, three shortcuts blocked for the right reasons). `node levels/heavy_return/recovery.mjs`: both cases win. `node tools/novelty.mjs heavy_return`: PASS (invented). `tools/audit.mjs --fast`: ok. Build and catalog regenerated.

## What fails
Nothing.

## Next
Finished. Optional: `node kit.mjs solo heavy_return` (never a design goal).

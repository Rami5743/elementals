# Resume: Wading Home (4p, motor off, order 440)

## Design
Every home stands on a shelf over its owner's own liquid, so whoever stands in it can lift anyone into that home but themself; a latched heavy plate in Fire's home opens B-C (Earth must be lifted into Fire's home), Air's turbine in Earth's home holds A-B, the freeze pad is upstairs (Water can't be last). The last one up climbs Air on the frozen pool, because only Air jumps back out of the ice.

## What passes
`node kit.mjs check wading_home`: no problems, 34.8 s, 4/4 gems, par 4200, two shortcuts fail for the intended reasons, no ? notes. `node levels/wading_home/recovery.mjs`: 3 mistakes + plain, all win. `node tools/novelty.mjs wading_home`: PASS (invented, last-ladder-must-be-the-flier). audit --fast: ok. NOTES.md and meta.json written; review checklist gone through.

## What fails
Nothing.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit everything, push. Done after that.

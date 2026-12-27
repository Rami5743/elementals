# RESUME — toll_gate

## Design
A seesaw lying across a one-tile crawl is a gate: its crawl half rises and fills the crawl whenever
the pan on the other side (the toll) is heavier than what stands on the crawl half. Earth + Air pay a
stone's toll together, Earth moves the stone onto the next gate's pan (its key, and his own toll), Air
flies round to pay it from the far end, and at the last gate Earth goes into Air's cell first.

## What passes
Everything. `node kit.mjs check toll_gate`: no problems, 25.1 s, par 50 s, 2/2 gems, 6 shortcuts fail
for the intended reasons. `node levels/toll_gate/recovery.mjs`: 5/5. `node tools/novelty.mjs
toll_gate`: PASS (invented). `tools/audit.mjs --fast`: ok. build.mjs and catalog.mjs run.

## What fails
Nothing.

## Next
Done. (Optional: `node kit.mjs solo toll_gate` was not run; the level is co-op only.)

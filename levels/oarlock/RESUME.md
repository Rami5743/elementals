# Oarlock — resume notes

## Design (two sentences)
Water + Air, motor off: a boulder floats in a one-tile tunnel (Water's lake, then Air's mist) where no body can push it; each half has a shutter that rows it east while that liquid's owner sits in a bay beyond it, and each rower is carried over the partner's liquid up top to get there. The one wicket between the two stairs is open while either seat is held, so Water rows first to let Air through and Air stays seated to let Water through; the stone's last stop opens the gate.

## What passes
`node kit.mjs check oarlock`: no problems, 22.7 s, 2/2 gems, three shortcuts fail as intended. `node levels/oarlock/recovery.mjs`: 5/5. `node tools/novelty.mjs oarlock`: PASS (invented). build + catalog run.

## What fails
Nothing.

## Next
Done. (Generator: scratchpad oarlock/gen.mjs, v2 with Air's bay at x=20.)

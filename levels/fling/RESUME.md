# Resume: Fling (3p, motor on, order 442)

## Design
Fire, Water, Earth. A one-tile ferry starts with a stone in its only seat: the bare deck is a head-stand up but the stone's top is a throw up, so Water throws Earth onto the stone, Fire stands in his lava notch to run the ferry, Earth shoves the stone off from a ledge at the far stop into a water berth whose heavy plate only a floating stone can press, and the berthed stone keeps the ferry running so Fire can leave his notch and ride; Water crawls under the sludge last.

## What passes
`node kit.mjs check fling`: no problems, 24.9 s, 3/3 gems, par 50 s; four shortcuts fail for the intended reasons. `node levels/fling/recovery.mjs`: four mistakes + plain, all win. `node tools/novelty.mjs fling`: PASS (invented, the-key-rides-in-the-only-seat). audit --fast: ok.

## What fails
Nothing. Solve time 24.9 s is under the 30 s aim; NOTES.md has the length line (phases tried and why not real puzzle). NOTES.md and the review checklist are written; tools/build.mjs and tools/catalog.mjs have run.

## Next
Done. Only if asked: kit.mjs solo (optional, never a goal).

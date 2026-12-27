# RESUME — toll_gate

## Design
A seesaw lying across a one-tile crawl is a gate: its crawl half rises and fills the crawl whenever
the pan on the other side (the toll) is heavier than what stands on the crawl half, so you pass only
by outweighing the toll, with your partner's weight added. Earth + Air pay a stone's toll of 3
together, Earth then sets the same stone as the toll (and key) of the second gate, and Air flies round
on breezes to make up his weight from the far end.

## What passes
`node kit.mjs check toll_gate`: no problems, solved in 19.9 s, both players needed. Beats: gate A paid by a stack; stone moved to toll B (key + toll); Earth re-weights toll A to power Air's breeze; Air pays gate B from the far end; Earth enters Air's cell first to pay gate C (2 crates) for her.
Facts learned: seesaw planks pass through rock (only bodies stop them); validation needs the plank's
row open, so crawl-pan rows are plugged with input-less doors (no tunnel under a raised pan).

## What fails
Still 19.9 s (just under 20). No NOTES.md, no shortcuts, no gems, no recovery.mjs yet.

## Next
Gems (tools/gem-spots.mjs), shortcuts, NOTES.md, recovery.mjs, novelty, par = 2x.

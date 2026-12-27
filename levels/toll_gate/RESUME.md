# RESUME — toll_gate

## Design
A seesaw lying across a one-tile crawl is a gate: its crawl half rises and fills the crawl whenever
the pan on the other side (the toll) is heavier than what stands on the crawl half, so you pass only
by outweighing the toll, with your partner's weight added. Earth + Air pay a stone's toll of 3
together, Earth then sets the same stone as the toll (and key) of the second gate, and Air flies round
on breezes to make up his weight from the far end.

## What passes
`node kit.mjs check toll_gate`: no problems, 25.1 s, par 50 s, 2/2 gems, 6 shortcuts fail for the
intended reasons. `node levels/toll_gate/recovery.mjs`: 5/5 mistakes recovered.
Facts: seesaw planks pass through rock (only bodies stop them); crawl-pan rows are plugged with
input-less doors; Earth hopping on Air's head DOES climb a 0.9 breeze, so the corridor ends in a
gap only a glide crosses (wall top 1 tile below the corridor floor, 2 tiles out).

## What fails
Nothing in check. NOTES.md not written yet; novelty, build, catalog not run.

## Next
NOTES.md (with the under-30 s length line), coin the idea key in tools/ideas.mjs, novelty, review checklist, build.mjs + catalog.mjs.

# Swing Vote: resume notes

## Design
Fire + Air, one rope: pan A (2 wide, first) deck to low landing, pan B (2 wide, second, 2:1 snatch block, own weight 1) deck to the sealed cage; on the rope Fire 1, crate 1, Air 0.5, B side halved. Fire's weight first sends Air up to the cage to throw the crate down; then crate + Air (1.5) outweigh Fire on B (1), Air's half being the casting vote, and Fire rides up to light the torch that opens Air's gate.

## What passes
`node kit.mjs check swing_vote`: no problems, solved in 24.2 s (par 60 s), 2/2 gems, three shortcuts fail for the right reason. B is 1 wide between crawl cells (no head-stacking near the cage openings, which would allow a jump-throw).

## What fails
Nothing in check. Still to do: recovery.mjs, NOTES.md, meta.json, par 2x, length (23.8 s < 30: plan a further phase or justify).

## Next
recovery.mjs (Fire boards A first; crate onto A too early; Air off-centre on B stalls it; Fire home before Air out; Air drops down the hole onto the crate).

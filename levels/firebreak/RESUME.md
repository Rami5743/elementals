# RESUME — firebreak (3p Fire + Water + Earth, motor OFF, order 496)

## Design
Flames across a one-wide loop-lift shaft are its only middle stops (a rider going up stalls under them, one coming down is set on top of them) and Water puts them out by riding into them. Fire rides down to the loft lever that frees Earth, Earth rides up to the cellar post that frees Water, and Water rides last. Generator: scratchpad firebreak/gen.mjs (level.json is the source of truth).

## What passes
`check`: no problems, 36.5 s, par 75 s, 3/3 gems, both shortcuts fail for the right reason. `recovery.mjs`: 5/5 cases win. `novelty.mjs`: PASS (invented). `audit.mjs --fast`: ok. NOTES.md complete with the review checklist.

## What fails
Nothing.

## Next
build.mjs + catalog.mjs, commit and push. Optional: a deeper second phase (all tried so far stranded the level or made the flames redundant).

# Resume: ground_crew (Ground Crew, 3p, Fire + Water + Earth, motor off, order 409)

## Design
A gale rises out of the middle of a mud strip under a low roof, so it can only be entered from Earth's head: Earth wades a partner out, the wind lifts them off him, and no wind ever lifts Earth. Earth's only way up is as Fire's cargo in the lava gale, which Earth's own heavy plate powers (useless: he can't hold it and ride) or Water's plate in the loft, which only the mud gale reaches; so Fire flies up first on Earth's plate to light the torch that starts the mud gale, comes back down, Earth throws Water up to the loft, and Fire carries Earth up the wind Water now keeps.

Pieces: west bank (start), then with mud strip + mud gale (torch-powered, to the loft), heavy plate H (lava gale), lava strip + lava gale (2.7, to the gallery); loft with Water's water-pocket plate (lava gale); gallery with the torch, exits, a chute back to the hall; loft -> gallery is a one-way crawl with a 4-tile drop.

## What passes
`node kit.mjs check ground_crew`: No problems. Solved in 23.5 s (par 50 s), 3/3 gems, no deaths, all three co-op idle tests, 3 shortcut scripts fail for the right reasons. `recovery.mjs`: 4/4 mistakes recover with no death. `tools/novelty.mjs`: PASS (invented), key `launch-pad-in-the-mud` added to tools/ideas.mjs. `tools/audit.mjs --fast`: ok. NOTES.md has the review checklist. build.mjs and catalog.mjs regenerated in the same commit.

## What fails
Nothing.

## Next
Done. (Optional someday: `node kit.mjs solo ground_crew`; the level is co-op only by default.)

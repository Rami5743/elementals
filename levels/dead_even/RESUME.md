# Dead Even: resume notes (3p Water+Earth+Air, motor off, order 419)

## Design
One rope: cage Q (2 wide, lights' side) and cage P (1 wide, carrying a crate locked in wells), so on the
rope Earth (2) outweighs Water + Air (1.5) and only crate + Water + Air (2.5) lift him. The only door
to Earth's cage foot opens while somebody stands on the lowered cage there AND Air turns the turbine
upstairs, so Water (exactly the crate's weight) must stay down as the tie while Air climbs back up.

## What passes
check: 33.9 s, 3/3 gems, par 70 s, no problems, four shortcuts fail for the designed reasons.
recovery.mjs: six mistakes, all win with nobody dying. novelty: PASS (invented),
`cage-door-opens-only-on-a-tie` added to tools/ideas.mjs. audit --fast: clear. NOTES.md final.

## What fails
Nothing. Remaining: run tools/build.mjs and tools/catalog.mjs, commit and push.

## Next
Publish (build + catalog), final commit.

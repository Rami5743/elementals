# Dead Even: resume notes (3p Water+Earth+Air, motor off, order 419)

## Design
One rope: cage Q (2 wide, lights' side) and cage P (1 wide, carrying a crate locked in wells), so on the
rope Earth (2) outweighs Water + Air (1.5) and only crate + Water + Air (2.5) lift him. The only door
to Earth's cage foot opens while somebody stands on the lowered cage there AND Air turns the turbine
upstairs, so Water (exactly the crate's weight) must stay down as the tie while Air climbs back up.

## What passes
`node kit.mjs check dead_even`: solved in 32.3 s, no problems (no gems yet, no shortcuts yet).
Layout: gale B rises into a one-tile loft that drops back into the hall left of cage Q, so nobody
ever crosses Q's open top. Air boards the crate first, Water climbs onto her.

## What fails
Nothing in check. Not yet done: gems (one each), shortcut scripts, recovery.mjs, par, hints,
meta.json, final NOTES.md, novelty, build/catalog.

## Next
Gems with tools/gem-spots.mjs; shortcuts (Air as the tie; Earth boosted up Q's shaft; Earth into a
gale on a head; the held door); recovery.mjs (Earth rides back down if the lights leave P early).

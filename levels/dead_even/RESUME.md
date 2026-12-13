# Dead Even: resume notes (3p Water+Earth+Air, motor off, order 419)

## Design
One rope: cage Q (2 wide, lights' side) and cage P (1 wide, carrying a crate locked in wells), so on the
rope Earth (2) outweighs Water + Air (1.5) and only crate + Water + Air (2.5) lift him. The only door
to Earth's cage foot opens while somebody stands on the lowered cage there AND Air turns the turbine
upstairs, so Water (exactly the crate's weight) must stay down as the tie while Air climbs back up.

## What passes
`node kit.mjs check dead_even`: solved in 33.9 s, 3/3 gems, par 70 s, no problems; four shortcut
scripts fail for the designed reasons (wrong tie; Earth on the crate; Earth on Air into gale A;
Earth thrown up cage Q's shaft, tops out 6 tiles of 13). Hall raised a row so the rope travels 13
tiles: a three-high tower with Earth on top peaks 2.4 tiles short of the hall floor (probe).

## What fails
Nothing in check. Not yet done: recovery.mjs, meta.json, final NOTES.md, ideas.mjs key, novelty,
review checklist, audit, build/catalog.

## Next
recovery.mjs (wrong tie; nobody ties; lights leave cage P early so Earth sinks back; Earth on the
crate at the start; a light falls into P's open well), then meta/notes/novelty.

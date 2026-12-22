# RESUME — send_and_fetch (4p, motor off, order 463)

## Design (two sentences)
Four keys hang at rider height over three-tile pockets of the four liquids, so each is worked by one fixed
pair (torch over water: Water carries Fire; turbine over lava: Fire carries Air; freeze pad over mud: Earth
carries Water; heavy plate over mist: Air carries Earth), and with four players those pairs fall into two
complementary halves. Each storey is climbed twice: the pair working a key sends the other half up and is
stranded, and the half it sent works a key upstairs that fetches it (S->M: Air+Earth's plate holds the
door for Water+Fire, whose torch opens it for good; M->Top: Earth+Water's pad freezes the gale's lake for
Fire+Air, whose turbine runs the lift that is Earth's only way up).

Earlier tries, abandoned: doors across a lift shaft as the only stops for people (riders can step or jump
off a moving platform at any room mouth), a wide door as a ram for players (measured: it shoves bodies to
its tip and a body pinned at a wall stops it, but no puzzle came of it), lifts resting on lifts (they pass
through each other).

## What passes
`check`: no problems — 44.4 s, par 90 s, 4/4 gems, all four needed, five shortcuts fail for the
right reason. `recovery.mjs`: four cases win with nobody dead. `novelty.mjs`: PASS (invented),
key `half-the-party-sends-the-other-up` added to tools/ideas.mjs. NOTES.md and meta.json written.
Generator: scratchpad send_and_fetch/gen.mjs.

## What fails
Nothing known. Publishing step (tools/build.mjs, tools/catalog.mjs, tools/audit.mjs --fast) in progress.

## Next
Commit the regenerated index.html / catalog files with the level, push.

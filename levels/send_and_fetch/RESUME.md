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
`check`: solved in 43.6 s, no deaths, all four needed. Map: start hall (mist bay + scale, door with a
sludge sill), behind the door a ladder of gratings with the torch's pool off the first one; middle hall
(mud bay + pad, grating into the one-tile lake corridor that leads to the 2.7 gale; turbine lift's foot
in a one-tile nook); top hall (lava bay + turbine, exits). Generator: scratchpad send_and_fetch/gen.mjs.

## What fails
Nothing in check. Not yet done: gems, shortcuts, NOTES, meta, recovery.mjs, novelty, par 2x.

## Next
Gems (tools/gem-spots.mjs), shortcut scripts (boost up the lift shaft, stacks into the corridor, Air
gliding to the keys, head-hold of the door), NOTES/meta/recovery.

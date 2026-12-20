# Passing Loop — resume notes

## Design
Fire + Water + Air. One freezepad is a set of railway points (west pool inverted, east pool normal), so exactly one pool is ice wherever Water stands; Fire must sit in the lava seat in the West to open Air's home, and Air must ride the breeze in the East to open Fire's home, so the two travellers must part (one stranded by the throw that lets the other go) and then pass each other in the middle hall, three throws in an order fixed by who is where.

## What passes
`node kit.mjs check passing_loop`: no problems, solved in 15.3 s (companions solution, no gems yet).

## What fails
Too short: 15.3 s against the 20 s floor / 30 s aim. No gems, no shortcuts, no recovery.mjs yet.

## Next
Add a real second phase to the swap (planned: the points room door / a key only reachable in the wrong phase), then gems via tools/gem-spots.mjs, shortcuts, recovery.mjs.
(Earlier draft "Tiebreak", a seesaw tie, was dropped: it is the campaign's Ballast.)

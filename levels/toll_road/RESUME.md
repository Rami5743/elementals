# Toll Road: resume

## Design
Two gates in one-tile tunnels, each needing a key held on both of its banks at once; Fire and Water walk round by their own liquid roads (lava between halls 0-1, water between halls 1-2), while Earth and the stone can only go through the gates. Fire's seats (two-deep lava holes) are both on the far side of their gates, so the crate and the stone, which start in the exit hall, must become stand-ins: the crate pushed into the far seat by Water, the stone brought BACK by Earth into the middle seat.

## What passes
`check`: solved in 42.7 s, no deaths, nobody can idle in their door. Only warning: Fire "can jump over gate0" (that is his lava road, by design).

## What fails
Nothing in check yet; still missing gems, shortcuts, recovery.mjs, NOTES.md, meta.json, hints, par.

## Next
gem-spots for three gems; shortcut scripts (hold a gate on a head in the tunnel; Water/Earth into Fire's road; crate pushed into a road); recovery.mjs; NOTES.md; novelty; build + catalog.

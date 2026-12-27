# Short Escort — resume

## Design
Two gates on one light plate come down onto whoever stands under them and stop at that height (30 px
for Fire/Water/Earth/stone, 28 for Air/crate), so only the no-taller may follow. Water holds the lake
frozen from a pad Fire unseals; the crate must be gate 1's doorstop with Air last behind it, Earth gate
2's, and the stone and crate end on the sludge-sill exit gate's two plates.

## Passes
level.json validates; solution runs through Fire's melt, Water's pad, the plate handover, the crate push.

## Fails
`earth timed out waiting for the stone onto the heavy plate at tick 2310 (at 21.75)`

## Next
Trace the gate-2 train (--trace 10 --ents gate2,crate,stone) and fix the hand-off.

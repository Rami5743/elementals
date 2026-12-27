# Short Escort — resume

## Design
Two gates on one light plate come down onto whoever stands under them and stop at that height (30 px
for Fire/Water/Earth/stone, 28 for Air/crate), so only the no-taller may follow. Water holds the lake
frozen from a pad Fire unseals; the crate must be gate 1's doorstop with Air last behind it, Earth gate
2's, and the stone and crate end on the sludge-sill exit gate's two plates.

## Passes
`node kit.mjs check short_escort`: no problems, solved in 32.8 s; plate off the wall, pad and exit gate on a step so objects cannot be lost (no gems or shortcuts yet).

## Fails
Nothing in check. Open design issue: the two ? notes (a player can hold the plate while another is the
doorstop, then walk over and follow) mean the crate/Air escort may not be forced.

## Next
Close the hold-and-walk-over route, add gems, shortcuts, recovery.mjs, NOTES.md, meta.json.

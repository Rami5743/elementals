# RESUME — crossed_lids (2p, Fire + Water, motor off)

## Design
Two pits (lava left, water right) under lids wired crosswise: the plate in each pit's crawl shuts the OTHER pit's lid, so a pier only ever bridges the partner's pit; Fire starts left and lives right, Water the reverse, and the swap needs the one crate (on the pillar between the pits) floated onto the sludge seam under the pillar, the one spot that touches both plates. Full design in DESIGN.md; generator in the session scratchpad (crossed_lids/gen.mjs).

## What passes
`node kit.mjs check crossed_lids`: no problems, solved in 13.8 s, both players needed.

## What fails
Too short (13.8 s, needs 20+, aim 30). No gems, no shortcuts, no NOTES/meta/recovery yet.

## Next
Add a second phase (crate starts away from the pillar, or a second job for the lids), then gems, shortcuts, recovery.mjs, NOTES, meta, novelty.

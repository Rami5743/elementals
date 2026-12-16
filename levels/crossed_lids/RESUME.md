# RESUME — crossed_lids (2p, Fire + Water, motor off)

## Design
Two wells (lava left, water right) under lids wired crosswise: the plate in each well shuts the OTHER well's lid, and a one-tile gate over the sludge seam between them opens only while both plates are pressed. Fire starts left and lives right, Water the reverse; the swap needs the crate (on the pillar between the wells) knocked into the open well and floated onto the seam, the one spot that touches both plates. Generator: session scratchpad crossed_lids/gen.mjs (copy of the layout logic is in DESIGN.md terms).

## What passes
`node kit.mjs check crossed_lids`: no problems, 21.6 s, 2/2 gems, par 2700; four shortcut scripts fail as intended; recovery.mjs: 4/4 cases win.

## What fails
Nothing in check. Still to do: NOTES.md, meta.json, novelty, review checklist, build + catalog.

## Next
NOTES.md, meta.json (order 435), coin the idea key in tools/ideas.mjs, novelty, review checklist, build + catalog.

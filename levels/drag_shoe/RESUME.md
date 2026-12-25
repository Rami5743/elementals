# RESUME — drag_shoe (4p, motor off, order 484)

## Design
A crate (the shoe) stops a rolling stone and is a brake that stays, but it can only be taken back
from the grating under it, and whoever takes it becomes the brake. Fire carries it from the first
grating to the second, Earth takes it on to the third (outer vault door latches) and pushes the stone
back up to the second (inner vault door held).

## What passes
`node kit.mjs check drag_shoe`: no problems, solved in 24.2 s, 4/4 gems, par 3000; three shortcut
scripts fail for the blocked reason. `node levels/drag_shoe/recovery.mjs`: 4/4 cases win, nobody dies.
`node tools/novelty.mjs drag_shoe`: PASS (invented). `node tools/audit.mjs --fast`: ok. NOTES.md written
(with the length line and the review checklist).

## What fails
Nothing known. The three `?` notes (berth, pocket, inner door) are answered in NOTES.md.

## Next
Done once build.mjs and catalog.mjs have run and the result is committed and pushed.

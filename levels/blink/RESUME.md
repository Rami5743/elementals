# Blink — resume notes

## Design
Every key brings a lift and, when LET GO, opens the changeover gate at that lift's foot (16-tile
portcullis + inverted 5-tile shutter) for 1.9 s while the lift leaves. Water's key works the well
(riders step off), Air's the hoist (boarders step on), Fire's both: one release lets Water off one
lift and Air onto the other.

## What passes
check: No problems, 41.9 s, 3/3 gems, 3 shortcuts fail for the right reason. recovery.mjs: 4/4.
novelty: PASS (invented) gate-opens-as-its-lift-leaves.

## What fails
Nothing in check. NOTES.md, review checklist, build.mjs + catalog.mjs, audit still to do.

## Next
NOTES.md, review checklist, node tools/audit.mjs --fast, build, catalog, commit.

# Catch Basin — resume notes

## Design
A runaway stone skims any pool and drops to the sump unless the pool's own element stands in its
way; then it stops in front of them and floats for good. The first stone must be thrown away on
purpose (in the right sump it holds Water's door), then hoisted back as the last stepping stone;
Fire and Water each catch the islands the other crosses.

## What passes
- `check`: no problems, no warnings, 39.7 s, 4/4 gems, par 90 s; 4 shortcuts fail for the right reason.
- recovery.mjs: 3/3 cases win; novelty PASS (invented); audit ok (1 barrier, interlock).

## What fails
- Nothing known.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit the generated files, push.

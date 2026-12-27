# Late Press: resume

## Design
A two-seat ferry on timed buttons turns back 1.1 tiles short of the far stop when its clock runs out, and each button's pocket door shoves the presser out while the clock runs, so the ferry reaches the far stop only on a prompt second press after it has turned back. The far gate opens only on a heavy plate over the ferry, so Earth rides every crossing as the key and never gets off: Fire + Earth first (wound by Water from her water pocket), then Earth steps off at home to let Water board ahead of him and Fire winds them over from his lava pocket.

## Passes
check: no problems, 31.4 s, 3/3 gems, two shortcuts fail for the right reason. recovery.mjs: 4/4 cases win. novelty: PASS (invented) with key-rides-out-and-home-and-never-lands. audit --fast: ok.

## Fails
Nothing.

## Next
Done; only regenerate (tools/build.mjs, tools/catalog.mjs) after any change. Generator kept at the session scratchpad late_press/gen.mjs (not in the repo).

# Kicked Upstairs: resume notes

## The design
Fire's clock pocket throws whoever presses it straight out into the wind the same clock starts, so
Air waits at the dead draught's foot, catches Fire on her head, carries him up and glides him to the
shelf, where he lights the torch that opens the shelf shaft. Both come back down; Fire stands on his
trapdoor and Air presses the clock herself, flying up the shaft past the turbine (which drops Fire
into his door) into her nook.

## What passes
`node kit.mjs check kicked_upstairs`: no problems, no warnings; 31.1 s, par 65 s, 2/2 gems, three
shortcut proofs, computer partners all four games. `recovery.mjs` 7/7. `tools/novelty.mjs` PASS
(invented: clock-throws-its-presser-aboard). `tools/audit.mjs --fast` ok (1 barrier). Windows:
clock 470 ticks; run 1 slack 144 ticks, run 2 slack 105 ticks to the nook; turbine run-down 120;
the one-press cheat misses by >= 105 ticks. Generator: scratchpad/kicked_upstairs/gen.mjs.

## What fails
Nothing.

## Next
Done once tools/build.mjs and tools/catalog.mjs have run and everything is committed and pushed.

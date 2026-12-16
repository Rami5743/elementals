# RESUME: plucked (3p Fire+Water+Earth, motor ON, order 433)

## Design
A rolling stone is the only ferry down a two-high tunnel over sludge and mud, and a 2.0 gale over the mud span lifts a light rider straight off the moving stone into the loft; Earth (whom no wind lifts) and any rider with the wind stilled go on through a far door the stone opens for itself (heavy keel plate) into the far bank. The gate wants two of three keys (Water's hold button at home, Fire's in lava on the far bank, Earth's heavy scale on the far bank), and the scale also stills the wind, so Fire crosses on Water's and Earth's keys, Earth hauls the stone back by lift and corridor, and Water is lifted only if Earth steps off the scale after the stone leaves the gate and before it reaches the wind (about 115 ticks).

## What passes
Everything. check: no problems, 37.8 s, par 75 s, 3/3 gems, all players needed, five shortcuts fail for the right reasons. recovery.mjs: four cases win. novelty: PASS (invented) on gale-plucks-the-rider-off-the-ferry. audit --fast: ok. NOTES.md with review checklist written. Motor window measured: Earth may step off the scale 24 to 148 ticks after the gate starts to open (125 ticks, 2.1 s).

## What fails
Nothing.

## Next
Done: tools/build.mjs and tools/catalog.mjs run, committed and pushed on claude/levels-3p.

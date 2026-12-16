# RESUME: plucked (3p Fire+Water+Earth, motor ON, order 433)

## Design
A rolling stone is the only ferry down a two-high tunnel over sludge, and a 2.0 gale over the end of the run lifts a light rider straight off the moving stone into the loft, while Earth (whom no wind lifts) and a rider with the wind stilled ride on into the far bank. The gate wants two of three keys (Water's hold button at home, Fire's in lava on the far bank, Earth's heavy scale on the far bank) and the scale also stills the wind, so Fire crosses on Water's and Earth's keys, Earth ports the stone back by the lift and corridor, and Water is lifted only if Earth steps off the scale after the stone has left the gate and before it reaches the wind (about 100 ticks).

## What passes
level.json builds (scratchpad gen.mjs). Probe: crossing with Earth on the scale lands Fire and the stone on the lift in F; stepping off between tick ~45 and ~150 after the gate opens plucks the rider into the loft.

## What fails
No solution.mjs yet.

## Next
Write solution.mjs (Earth down the corridor and shaft to the scale; Water holds; Fire crosses; Earth lifts the stone and pushes it along the corridor into the pocket; Water boards; Fire holds his button; Earth steps on and off).

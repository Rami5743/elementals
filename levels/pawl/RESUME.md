# RESUME — pawl (3p, Fire + Water + Earth, motor off, order 412)

## Design
A seesaw keeps its tip with nobody on the other pan while Fire stands under the raised pan in a lava
pocket (the pawl), which frees Earth to leave the counterweight for the heavy plate that, with the
rider's plate, opens the water gallery. Water goes up first and pulls a lever inside that lets Fire
ride up later with no one at the plate.

## What passes
`node kit.mjs check pawl`: no problems, solved in 20.2 s, each player needed. Geometry: pans 2 wide
(x 16-17, 18-19), range 3.3125, y 555/32 so B up is exactly one body above Fire's lava lip (row 17).
Door 6 tall (rows 9-14) so it takes ~40 ticks to come back down after the rider leaves the plate.

## What fails
Nothing in check. Not done yet: gems, shortcut scripts, the held-door ? note, recovery.mjs, signs,
par (2x), novelty, build/catalog.

## Next
Gems via tools/gem-spots.mjs; shortcut scripts (Fire on A in Earth's place; boost into the gallery;
Fire first); recovery.mjs.

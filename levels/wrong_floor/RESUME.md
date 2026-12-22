# RESUME: wrong_floor

## Design
Earth must ride the rope's counterweight pan down to lift the stone, but only Earth can push it off at the top, so a brake (Air's turbine) holds it there while Fire flies Earth back up the lava flue. Full plan in DESIGN.md; generator in the scratchpad (wrong_floor/gen.mjs), reproduced by level.json itself.

## What passes
level.json validates; spawns safe. Solution runs through the loading phase and the first flue flight.

## What fails
`earth timed out waiting for the pan at the bottom at tick 1824 (at 6.50)` on the main lift.

## Next
Trace the main lift (--trace 20 --ents rope,brake,stone): does the cage stall under the shut brake, does the turbine open it?

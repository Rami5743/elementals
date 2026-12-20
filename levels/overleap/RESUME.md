# Overleap — resume notes

## Design
A shuttle runs from the start hall through a slit at the foot of a wall that only its deck fits, over a deep pit and up a one-wide shaft to the far bank; riders are scraped off at the wall, so every crossing is Air (one rider on her head) rising in the breeze, over the wall top and down the chamber beyond onto the shuttle as it comes out of the slit. The shuttle runs only while two of four element keys are on (near: Earth's heavy plate, Water's notch; far: Fire's torch, Water's notch) and goes home below two, so the order is forced: Fire first (lights the torch), Water second, Earth last (hopping on Air's head to climb the breeze).

## What passes
`node kit.mjs check overleap`: solved in 48.9 s, no deaths, every player needed. Layout v2 (gen.mjs): breeze has no floor (drops to the return tunnel), so no tower can stand under it; pit 10 deep; far bank 15 tiles above the pit floor.
Measured: 3-player tower reach 9.63 tiles (10.94 with Air at the bottom, 14.2 for four); 2-player boost under the old layout reached row 5.69 only. Earth hopping on Air climbs the 0.9 breeze with any period 12..24 ticks.

## What fails
Nothing in check. Wall top raised to row 3 (hall towers reach 4.25 at best). Landing window 190 ticks (leave 130 before to 60 after the shuttle starts). Three shortcut scripts fail for the right reasons. To do: gems, NOTES, meta, hints, par, recovery.mjs, novelty, build+catalog.

## Next
Window probe on v2, then shortcuts.

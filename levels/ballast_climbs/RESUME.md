# Resume: Ballast Climbs (ballast_climbs), 3 players (Fire, Water, Earth), motor OFF, order 453

## Design
On the rope Fire + Water weigh exactly Earth (a tie), so lifting Earth needs the crate too, and the crate starts downstairs: the pair's first ride down must haul the crate UP before their second can haul Earth up.
Fire alone floats the crate out of its lava dock, Water alone freezes the strip it must cross into the bottom cage; Fire and Water climb by private gale shafts behind one-tile crawls of their own liquid (Earth can never enter one: probed, a hopping Earth on Fire's head rides an enclosed 2.0 gale to the top).

## What passes
level.json validates (v2 layout: gale shafts at x=2 and x=37, gallery of one-way ledges on row 3).

## What fails
No solution yet.

## Next
Write solution.mjs (companions), run check; generator is in the session scratchpad (gen.mjs), layout described in DESIGN.md.

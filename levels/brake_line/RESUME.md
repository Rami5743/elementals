# RESUME — brake_line

## Design
The stone starts on the anvil it must end on; Air lifts it off from below (shutting gate X, Fire's
road), carries it up her lift to the shelf, Earth rolls it down a hill split into zones only Water
and Fire can reach, and each brake's berth opens Earth's way home before it rolls back onto the
anvil. Full design in DESIGN.md; generator in the session scratchpad (gen.mjs, mirrored here as
the tiles in level.json).

## What passes
level.json validates and builds. Solution runs: Fire reaches his post via gate X, Air takes the
stone off the anvil from below (gate X shuts), rides the lift up, the lintel scrapes the stone off,
Earth pushes it over the crest, it stops against Water at berth H and the hatch opens, Earth gets
into the bay.

## What fails
Water's step-aside: the stone parks with its corner resting on Water's head, so her jump into the
ceiling hole carries it off ("water died at tick 2130": she then walks into the lava).

## Next
Change how a brake steps aside (stand on a flat cell at the slope's foot and drop through a
grating, or move the stone's berth so it rests clear of the head), then finish L and the final
roll onto the anvil.

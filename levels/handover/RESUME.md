# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air rides a thermal with Fire on her head and glides him over a hole; Fire drops off into a one-tile
lava notch against an overhang, and Air, sinking at 1.6 px a tick, has to come down on his head (the
overhang guides her there), because out there lava is the only floor and only Fire stands in it.
Fire then wades her through a 2-tile lava tunnel to the far room, where she hops off his head onto a
bank and spins the turbine that starts the gale lifting Fire to his ledge.

## Passes
- level.json validates (generator: scratchpad/handover/gen.mjs). Measured: Air glides 3.4 px/tick
  across, sinks 1.6 px/tick, identical with Fire on her head.

## Fails
- no solution yet ("solution.mjs has no scripts for this group").

## Next
- write solution.mjs (fire, air), measure thermal climb, handover window.

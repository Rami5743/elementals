# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air rides a thermal with Fire on her head and glides him over a hole; Fire drops off into a one-tile
lava notch against an overhang, and Air, sinking at 1.6 px a tick, has to come down on his head (the
overhang guides her there), because out there lava is the only floor and only Fire stands in it.
Fire then wades her through a 2-tile lava tunnel to the far room, where she hops off his head onto a
bank and spins the turbine that starts the gale lifting Fire to his ledge.

## Passes
- `check`: solved in 22.5 s, no problems (no gems yet, no shortcuts yet).
- level.json validates (generator: scratchpad/handover/gen.mjs). Measured: Air glides 3.4 px/tick
  across, sinks 1.6 px/tick, identical with Fire on her head.

## Fails
- nothing fails; missing: gems, shortcuts, recovery.mjs, NOTES, length (22.5 s < 30).

## Next
- measure the handover window; write shortcuts (Fire floats over alone, boost from pit);
  a further phase for length; gems via tools/gem-spots.mjs.

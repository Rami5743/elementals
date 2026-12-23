# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air rides a thermal with Fire on her head and glides him over a hole; Fire drops off into a one-tile
lava notch against an overhang, and Air, sinking at 1.6 px a tick, has to come down on his head (the
overhang guides her there), because out there lava is the only floor and only Fire stands in it.
Fire then wades her through a 2-tile lava tunnel to the far room, where she hops off his head onto a
bank and spins the turbine that starts the gale lifting Fire to his ledge.

## Passes
- `check`: no problems, solved in 13.6 s. Thermal is now walled (left only from the top) and every
  fall goes to a cellar that leads back to the start room behind the ford, so Air can never take a
  second flight alone: the catch has to happen in one flight.

## Fails
- too short: 13.6 s (< 20). No gems, shortcuts, recovery, NOTES yet.

## Next
- add a second real phase (target 30 s); then gems, shortcuts, recovery.mjs.

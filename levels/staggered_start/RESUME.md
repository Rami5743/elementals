# RESUME — staggered_start

## Design
Water + Air, motor on. Two stones on one slow belt open two gates as they cross heavy plates; the
gates lie on the road in the opposite order to their plates, so the stones must be released
staggered wider than the plate spacing (Air's turbine releases one, Water's seat the other).

## Passes
Design written (NOTES.md draft). level.json validates. Probe: brake holds the trailing stone, belt 1.5 px/t, each gate passable ~118 ticks.

## Fails
solution.mjs: air died jumping gate B's sludge (jumped while the gate was only 40 px open).

## Next
Wait for gates fully open before the hop; tune DELAY; generator lives in scratchpad gen.mjs (params via P env).

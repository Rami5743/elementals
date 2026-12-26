# Resume: request_stop (4p, motor on, order 494)

## Design
In a 1.54 thermal a tower with Earth in it parks its top rider exactly level with the one stop
(a tunnel with a slow wide door keyed by a plate at the column top); light riders float past it,
so Earth rides as ballast under every light passenger. Fire drives the first ride from a lava
alcove below, Water the second from a water alcove above, so Water goes first and Earth rides twice.

## What passes
level.json validates; spawns safe. Probes (scratchpad) confirm: a lone light rider cannot enter
the stop even holding Right through the rise; every ballasted top rider can.

## What fails
`check`: solution.mjs has no scripts for this group (starter solution still in place).

## Next
Write solution.mjs (companions or scripts), then shortcuts: light rider alone, Fire boards his own ride.

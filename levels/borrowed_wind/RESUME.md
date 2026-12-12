# Resume: borrowed_wind

## Design
Earth's heavy plate keeps a gale blowing over a 16-tile chasm, but the far turbine's door opens only while he lets go of it. So Air flies over on his wind, winds the far turbine, and flies back on that borrowed wind to carry Earth across before it runs down (Fire holds the nook's second door).

## What passes
level.json validates (generator: scratchpad borrowed_wind/gen.mjs; full design in DESIGN.md).

## What fails
`air timed out waiting for Air across the chasm at tick 987 (at 8.78)`: Earth on the plate at x=9 blocks Air's walk.

## Next
Air hops over Earth with go() before walking into the gale; then follow the scripts through the turbine round trip.

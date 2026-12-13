# Dead Even: resume notes (3p Water+Earth+Air, motor off, order 419)

## Design
One rope: cage Q (2 wide, lights' side) and cage P (1 wide, carrying a crate locked in wells), so on the
rope Earth (2) outweighs Water + Air (1.5) and only crate + Water + Air (2.5) lift him. The only door
to Earth's cage foot opens while somebody stands on the lowered cage there AND Air turns the turbine
upstairs, so Water (exactly the crate's weight) must stay down as the tie while Air climbs back up.

## What passes
level.json validates (`node kit.mjs check dead_even`: level.json is valid, spawns safe).

## What fails
Solution scripts: "water timed out waiting for cage P to reach the foot at tick 2486 (at 9.50)".

## Next
Trace the final descent on cage P (Water stepping down onto the crate in P's top well).

# Resume: borrowed_wind

## Design
Earth's heavy plate keeps a gale blowing over a 16-tile chasm, but the far turbine's door opens only while he lets go of it. So Air flies over on his wind, winds the far turbine, and flies back on that borrowed wind to carry Earth across before it runs down (Fire holds the nook's second door).

## What passes
`node kit.mjs check borrowed_wind`: No problems. Solved in 22.9 s (par 50 s), 3/3 gems, no deaths, co-op idle tests, 5 shortcut scripts fail for the right reasons. recovery.mjs: 5/5 mistakes recover, no deaths. novelty: PASS (invented). audit --fast: ok. Turbine window: 690-tick run-down, the round trip uses 551, 139 ticks (2.3 s) spare.

## What fails
Nothing.

## Next
Done: build + catalog regenerated and committed in the same commit as the level.

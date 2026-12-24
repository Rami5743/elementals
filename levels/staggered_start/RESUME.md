# RESUME — staggered_start

## Design
Water + Air, motor on. Two stones (two crates ride between them as spacers) go out on one belt
while Air's turbine runs. Gates B, A, C lie on the road in that order, but their plates lie A, B, C
along the belt, so Water must hold the trailing stone back with her seat-brake until the lead stone
flickers gate A open. Then she lets it go and sprints up the stair.

## Passes
check: no problems, 20.4 s, 2/2 gems, par 45 s; five shortcuts fail (four at gate A, one at C).
recovery.mjs: 3 cases win. novelty: PASS (invented) windows-come-in-stone-order. audit --fast: ok.
Release window 180..370 ticks after the spin; each gate passable 137 ticks.

## Fails
Nothing failing.

## Next
Done once build.mjs + catalog.mjs have run and everything is committed and pushed.

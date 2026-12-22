# Resume: Long and Short (2p, Earth + Fire, motor ON)

## Design
One rolling stone, one chute, two throws: the first must fly long (over the short ledge into the
far chute, whose plate latches the hatch that is Fire's quick way down, and the return belt + lift
bring the stone back to Earth); the second must stop short, which takes Fire standing at the
chute's foot as the brake and then jumping up out of its way. The clock that starts the feed stands
on Fire's lava, so Fire starts the stone himself and must race it round over his road and down the
hatch shaft (the race is the motor moment).

## Passes
- `node kit.mjs check long_and_short`: no problems, 32.3 s, 2/2 gems, par 3900. Race slack 133 ticks (2.2 s).

## Fails
- nothing in check. Still to do: gems (one per player), race slack measurement (>= 90 ticks),
  shortcuts list, recovery.mjs, NOTES.md, meta.json + ideas.mjs key, novelty, build + catalog.

## Next
- measure the race window (delay Fire's start); slow the feed belt if slack < 90 ticks.
- the generator lives in the session scratchpad only; level.json is the source of truth.

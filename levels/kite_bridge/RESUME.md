# Kite Bridge — resume notes

## Design
Air is a kite pinned at the top of a breeze shaft, and her plate is the only thing that holds a
one-tile bridge over the pit between the halves; the breeze is kept by Fire in his lava seat on the
near bank or by Water on her two-tile water seat on the far bank (one tile keeps the wind, the other
freezes the pool on the near bank). Air can never cross the bridge she holds, so Earth must push
the stone over the frozen pool and the bridge into a sludge pocket on the far bank, where only a
floating stone can ever press the plate that holds the bridge for good; then Water slides off the
wind tile (still freezing) to let the kite down and Air walks home last.

## What passes
- level.json valid; the solution runs and `check` reports no problems: solved in 24.9 s, no gems yet. Ice block (x=29) added so Fire must cross before the stone: makes Water's relief necessary.

## What fails
- Nothing fails. Still to do: under 30 s (look for a real extra phase), gems, shortcut scripts,
  recovery.mjs, NOTES.md, meta.json, novelty, build/catalog.

## Next
- Shortcut scripts: head-holding seatDoor, Earth pressing the keel from the hole edge, Fire leaving early.

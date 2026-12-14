# Kite Bridge — resume notes

## Design
Air hangs as a kite at the top of a breeze, and her plate holds the only bridge over the pit; the
breeze is kept by Fire in his lava seat (near bank) or Water on the join of her two-tile seat (far
bank, which also freezes the pool). Air can never cross the bridge she holds, so Earth floats the
stone into the keel (a heavy plate in a sludge hole no body can reach), which holds the bridge for
good; Water then slides onto the pad alone to let the kite down.

## What passes
- `node kit.mjs check kite_bridge`: no problems. 32.7 s, par 70 s, 4/4 gems, both shortcut
  scripts fail at the pit (x≈21.7).
- `node levels/kite_bridge/recovery.mjs`: five mistakes, all recover with no deaths.
- `node tools/novelty.mjs kite_bridge`: PASS (invented), keel-only-a-float-can-press.
- `node tools/audit.mjs --fast`: ok. NOTES.md, meta.json (order 422), hints, signs done.

## What fails
- Nothing.

## Next
- Run `node tools/build.mjs` and `node tools/catalog.mjs`, commit everything, push.

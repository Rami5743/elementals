# RESUME — mud_barge

## Design
A stone floating on mud is a barge that only Earth, wading behind it, can push, and only away from
himself; Fire rides it. It must wait as Fire's ladder at the tunnel mouth while Earth holds the gate,
ferry Fire again, and finally be parked on its berth in the tunnel from the far side (see DESIGN.md).

## Passes
`check`: solved in 23.4 s, no problems. Four shortcuts fail for the right reasons: Fire pushed into
the tunnel dies; Earth's head as ladder (gate shut); stone parked on the berth from the west (home
door shut once Earth shoves it off to get by); Earth on the berth + Fire holding the home door at the
sludge (Earth cannot get past). Map generator: scratchpad mud_barge/gen.mjs.

## Fails
Nothing in check. Missing: gems, recovery.mjs, NOTES.md, meta.json, novelty, par, build/catalog.

## Next
Gems with tools/gem-spots.mjs; recovery.mjs; NOTES.md; meta.json (order 497); novelty.

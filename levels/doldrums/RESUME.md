# RESUME — doldrums

## Design
Water + Air: one gale between two halls; Air crosses it upward only over Water's ice (Water on the
pad below), Water comes down only while Air stands on the tile that stills it. Air's home is
upstairs, so she climbs, comes back down her own mist chute to still the wind for Water, and climbs
again.

## What passes
level.json validates; solution runs: 20.9 s, no deaths, neither player can be left idle in a door.
Pool `latch` does nothing (measured): the moat uses duration 216000 instead.

## What fails
No gems, no shortcuts, no NOTES.md. 20.9 s is under the 30 s mark: needs a further phase.

## Next
Design a further real phase (not walking); then gems (tools/gem-spots.mjs), shortcut scripts,
recovery.mjs, NOTES.md, meta.json.

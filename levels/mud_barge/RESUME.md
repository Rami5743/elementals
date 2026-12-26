# RESUME — mud_barge

## Design
A stone floating on mud is a barge that only Earth, wading behind it, can push, and only away from
himself; Fire rides it. It must wait as Fire's ladder at the tunnel mouth while Earth holds the gate,
ferry Fire again, and finally be parked on its berth in the tunnel from the far side (see DESIGN.md).

## Passes
`check`: solved in 23.4 s, no problems; one shortcut (Fire pushed into the tunnel dies). Map is built by a generator in
the scratchpad (mud_barge/gen.mjs); level.json is the source of truth if that is lost.

## Fails
Nothing in check yet. Missing: gems, shortcuts, recovery.mjs, NOTES.md, meta.json, novelty, par.
Under 30 s: needs another real phase or the length line.

## Next
Fixed a hole (Earth stood on the berth for a lock on Fire's exit): the berth now opens Earth's home (with the torch), sludge under it. Next: shortcuts for the berth, the doorstop and the head-ladder; gems.

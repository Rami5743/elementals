# RESUME — long_fuse

## Design
The crate on a slow belt is a fuse: the gate upstairs is open only while it rides over plate `match`,
and the belts run only while the gale blows (crate on the foot plate, or Air on the turbine past the
gate). Forced order Air, Fire, Water: Water holds the pool frozen from below for both crossings, then
pushes the crate back up the stopped belt and races it while Air relights the wind.

## Passes
`check`: solved in 28.4 s, 3/3 gems, no problems; eight shortcut scripts all fail for the right
reason (Water first, Fire last, gust on the foot plate, head under the gate, Air last, two on one
fuse both ways, wind stopped with the crate on the plate). One-way chute from the exit room back to
the hall (fixes the Water-first soft-lock).

## Fails
Nothing in check. Still to do: recovery.mjs, NOTES.md (final), meta.json, ideas.mjs key, novelty,
build + catalog, review checklist.

## Next
recovery.mjs: Fire too slow, Water's fuse too short, Air off the turbine mid-race, crate knocked off
the foot plate, Water first then back down the chute.

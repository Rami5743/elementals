# RESUME — draughty_doors (2p, Water + Air, motor OFF)

## Design
Air's door stands at the top of the thermal that is her only way up, so she can only land at home
once the wind stops; the wind blows only while Water stands on a plate in a breeze (where Air cannot
stand). Air's door plate drives Water's lift DOWN, so once home Air must step out of her own door to
send Water up to hers.

## What passes
v8 (crate stand-in, firewall plug under the lift) passes check, no problems. Probed: thermal lifts Air off her door; Water holds plates in breeze/thermal; Water cannot climb a
1.54 thermal; Air carries Water up it; Air cannot hold the breeze plate.

## What fails
v5 (mutual wind-door deadlock) dropped: kit check places each player in their door at tick 0 and
requires inDoor, so a door under a wind that blows at the start is a hard problem; and the
necessity test teleports the idle player home, which is exactly the deadlock breaker.

## Next
v8 passes check (see solved line). Next: shortcuts, gems, recovery.mjs, NOTES, par.

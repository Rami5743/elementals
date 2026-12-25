# RESUME — draughty_doors (2p, Water + Air, motor OFF)

## Design
Air's door stands at the top of the thermal that is her only way up, so she can only land at home
once the wind stops; the wind blows only while Water stands on a plate in a breeze (where Air cannot
stand). Air's door plate drives Water's lift DOWN, so once home Air must step out of her own door to
send Water up to hers.

## What passes
v9: firewall plug replaced by a latched hatch in the lift shaft, opened from a plate in a pit under a loft breeze (Water only). check: no problems, 24.3 s, 4 shortcuts fail for the right reasons.
1.54 thermal; Air carries Water up it; Air cannot hold the breeze plate.

## What fails
v5 (mutual wind-door deadlock) dropped: kit check places each player in their door at tick 0 and
requires inDoor, so a door under a wind that blows at the start is a hard problem; and the
necessity test teleports the idle player home, which is exactly the deadlock breaker.

## Next
Next: NOTES.md, meta.json, signs, hints, par 3000, recovery.mjs, novelty, build, catalog.

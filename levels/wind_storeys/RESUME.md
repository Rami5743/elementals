# Wind Storeys: resume notes

## Design (two sentences)
One shaft holds three stacked winds (4.0 at the bottom lifts everyone, 2.0 in the middle lifts all but
Earth, 0.9 at the top lifts only Air), so each player is carried to a different storey (Earth L1, Fire
L2, Air L3) and nobody but Earth can come back down: Earth by a ground-pound dive, the light ones only
in a calm, which is a heavy plate at the shaft's foot that only Earth can hold. Fire and Air's homes are
in the vault at the foot behind a door on Fire's timed clock (in a lava niche at L2, opened by Air's
turbine at L3, whose room Earth holds open from L1), so Earth must ride up to hold the chain open and
then dive down inside the clock to make the calm that drops them home.

## Plan (before JSON)
- Roles: Earth = the only diver and the only weight for the calm plate and for the L1 key.
  Air = the only one the top breeze lifts, and the only one who turns the turbine at L3.
  Fire = the only one who stands in the lava niche at L2 to press the vault clock.
- Order: all ride up; Earth on P1 (L1) opens Air's room; Air touches the turbine (run-down opens Fire's
  niche); Fire presses the vault clock; Air is out of her room before Earth leaves P1; Earth dives onto
  the calm plate; Fire and Air drop down the dead shaft and walk into the vault before the clock ends;
  Earth steps off, the wind returns, he rides back to his home at L1.
- Twist: the exits for the two who can only go UP are at the bottom; the one who can come down has to go
  up first only so that he can come down at the right moment; the calm that brings them home is him.
- Wrong plans: Earth waits on the calm plate below (then nothing blows and nobody gets up); Earth leaves
  P1 before Air is out (she is shut in; he rides up again); Earth dives late (the vault door shuts; he
  steps off, the wind takes both light players back up to their storeys to try again).
- Motor: two windows, both >= 1.5 s from the worst waiting spot: Fire pressing inside the turbine's
  run-down, and Earth's dive + the fall inside the clock.

## What passes
Two rounds now: round 1 Air goes up alone to spin the turbine that opens the kiln (Fire lights the
torch that opens Earth's post room) and Earth's first calm brings her back down; round 2 is the core.
check: no problems, 28.2 s, 3/3 gems, 4 shortcuts fail for the right reasons. Dive window 2.25 s from the worst waiting spot (clock 400).

## What fails
No NOTES, meta, recovery yet. 28.2 s (under 30: NOTES needs the length line).

## Next
recovery.mjs, NOTES.md, meta.json, idea key in tools/ideas.mjs, novelty, audit, build, catalog.

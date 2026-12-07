# RESUME — sieve (3p, motor off, Fire+Earth+Air)

Started 16:38 UTC, deadline 17:58.

## Design (milestone 1, before JSON)
Invented idea `door-in-the-shaft-sieves-the-lift` (probed: lift with rider stalls under a shut door;
going down the platform passes through and leaves its rider standing on the door).

- One lift, one-tile shaft from the bottom hall (B) to the top (T). Shaft door D halfway, opened by
  Air's turbine at T (the one barrier). Heavy plates hung just above D (P_over) and just below it
  (P_under) both open Earth's exit gate EG in the middle room (MR).
- Stone + Earth start in MR. Stone can't be lifted onto D from MR (two tiles up).
- Right plan: push stone down the shaft to B foot (`=` over the lift), Fire (lever in a lava nook)
  sends it up while Air holds D open at T, Air lets go, Fire sends the lift down: stone is set down on
  D (P_over) and the lift goes on to B, free. Earth rides up, stalls under D at MR's floor, walks home.
- Wrong plan: send the stone up with D shut: it stalls under D on P_under, EG opens, but the lift is
  jammed under the stone and Earth (at B) can never get up. Recover: Air opens D, stone goes on up.
- Shortcuts: Earth on D himself (can't also be home); Air holds EG (28 px: Earth can't follow).

## Status 17:07
Redesigned to avoid a restart trap: the stone starts on the `=` shaft foot over the lift (only the lift
moves it, so it can never sit on the foot with the lift above). Air's exit at T; Earth + Fire exits in
MR bay behind the gate (sludge sill). Earth runs Fire's ride from lever_mid. check passes, 33.3 s.

## Status 17:14
MR lever replaced by a heavy plate (Earth only); back draught for Air; 3 shortcuts proven; NOTES written.

## Next
shortcuts (stone held from below; Fire holds gate while Earth on door), NOTES, meta, ideas.mjs, novelty,
audit, gem-spots, build, catalog.

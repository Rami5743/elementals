# RESUME — shoulder_keys (2p Fire+Water, motor OFF, order 193)

Started 20:27 UTC. Branch claude/levels-2p.

## Design (paper)

**Core:** each player's switch hangs a body high over the OTHER player's liquid, under a two-tile
roof nobody jumps in, so it is reached only standing on the shoulders of the liquid's owner as they
wade in: Water works the freeze pad from Fire's head in the lava, Fire lights the torch from Water's
head in the pond.

Idea key (new): `key-hangs-over-the-other-lake`. Others: `freeze-bridge`, `twist-order`.
Probed: a freezepad senses overlap (a mid-air touch counts), and Water on Fire's head in lava
under a pad hung at row lava-2 freezes its pool.

Map (floor row 17):
- x1-4 Fire's exit room (tall), ledge `=` up to the roof road over the X tunnel.
- x5-8 pool X (water) in a one-tile tunnel: Fire crosses only while frozen; nobody rides in it.
- x9-13 lava lake L under a 2-tile roof; freeze pad hung at x11,y15 (targets X). Shaft at x9 from
  the roof road down into L: Fire's one-way way back from his exit room (no restart trap).
- x14-22 middle bank (spawns), 3-tile headroom.
- x23-27 pond W under a 2-tile roof; torch hung at x25,y15 opens gate G.
- x28-31 bank, gate G x32 (torch: never closes, so no doorstop), Water's exit room beyond.

Order: torch ride first (Water carries Fire into the pond), then pad ride (Fire carries Water
into the lava and BACK OUT — she has to go home right), then Fire runs left over the ice.
Pad first wastes the ice: the torch ride outlasts it, Fire must come back by the roof road and
the pad ride is done again.

Gems: Fire's hung in the pond beyond the torch, Water's in the lava beyond the pad.

## Status
- [x] design
- [x] level.json validates
- [x] solution runs (10.2 s — far too short, extending)
- [x] check clean, 38.7 s, 3 shortcuts fail, novelty PASS (invented)
- [ ] NOTES, audit, build+catalog

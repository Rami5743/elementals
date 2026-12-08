# Parole — resume notes

**Design.** Water + Air. Water drops through a ledge into a water-floored crawl and a cell under a
16-tile flooded tunnel (one tile high), where a freeze pad freezes the tunnel. The cell's only door
opens from a plate in the middle of the tunnel, so Air must stand on the ice while Water steps off
the pad (thaw starts, 420 ticks). Phase 1: release, Air runs EAST before the thaw; Water douses the
firewall at the turbine, Air spins it (exit gate in the west latches open). Phase 2: Water swims
home, back down the crawl, freezes again; Air walks onto the key, releases her, runs WEST.

**Passes.** level.json valid; the phase-1 release works.
**Fails.** Water stuck at (33.8,13.1): last jump of the east stair (ledge row 14 -> `=` at x34 row 12).
**Next.** Fix the stair, finish scripts, shortcuts, recovery.mjs, NOTES, idea key.

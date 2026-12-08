# Parole — resume notes

**Design.** Water + Air. Water drops through a ledge into a water-floored crawl and a cell under a
16-tile flooded tunnel (one tile high), where a freeze pad freezes the tunnel (thaw 300 ticks after
she leaves the pad). The cell's only door opens from a plate (the key) in the middle of the tunnel,
so Air must stand on the ice while Water steps off the pad. The gate home (west) needs the turbine
(east hall) and the yard plate (east room, beside the cell door) at once, so Water must be out of
the cell while Air is east: release 1, Air runs EAST before the thaw. Then Air is stranded east;
Water swims home, crawls back down, freezes again; Air walks onto the key, release 2, runs WEST.

**Passes.** `check` says No problems: 33.3 s, 2/2 gems, both shortcuts fail.
**Fails.** Nothing yet. `?` note on the cell door still to answer in NOTES.
**Next.** recovery.mjs, NOTES.md, meta.json + idea key, novelty, audit, par = 2x.

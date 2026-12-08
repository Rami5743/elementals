# RESUME — astride (4p, motor off, order 390)

## Design (concept)
Two "ledger" boards of plates. Each board is pairs of plates hung over two-tile pits of one
element's liquid: only the pit's owner can stand in it, and standing astride the join holds both
plates. Gate A (west hall -> east) counts keys from the mud pit (Earth), water pit (Water), a rock
plate (anyone) and a torch beyond the gate (Fire). Gate B (west hall -> Earth/Water homes) counts
keys from the lava pit (Fire) and mist pit (Air) on the east side.
Order: Earth+Water straddle, Air holds rock plate, Fire runs east and lights the torch (a key that
never lets go), which frees Air; Fire+Air straddle their pits east, opening gate B for Earth+Water.

## Passes
check: No problems (30.6 s, 4/4 gems, 3 shortcuts fail for the right reasons); novelty PASS (invented);
audit --fast ok; recovery.mjs 2/2 win.

## Fails
- nothing open.

## Next
Final commit: delete RESUME.md, node tools/build.mjs, node tools/catalog.mjs.

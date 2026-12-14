# RESUME — laid_from_home (3p, Fire + Water + Earth, motor off)

## Design
The only bridge between the east hall and home is a wide door that exists only while something is over it, so it
builds under whoever walks out from home and never from the east; only Water can get home without it, by the
flooded crawl under the floor. Water lays the bridge for Fire, Fire lights the home torch that opens Earth's cell,
Water goes back out to douse the flames, and Fire holds the bridge while the stone comes home onto the heavy plate.

## What passes
level.json validates; the first solution runs to tick ~1357 (about 23 s).

## What fails
`earth died at tick 1357 (x=5.38)`: Earth's hop over the sludge tile under gate G fell short. Fixed with a full
jump from x=7 (next run will tell). No NOTES.md, meta.json, shortcuts or recovery yet.

## Next
Get check green; the level is short (~23 s), so add a real second phase; then NOTES, meta, shortcuts, recovery.

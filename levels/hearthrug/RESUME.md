# Hearthrug — resume notes

## Design (two sentences)
Fire, Water, Earth. The only key to the gate on the long way round is a mat laid over a strip of lava in front of a trapdoor chute: only Fire (or the stone, floating) can stand on it, and whoever stands on it shuts the trapdoor (wired inverted), so the stone that must relieve Fire can only fall in once Fire gives the key up and shuts the gate behind the others; the stone also starts as the key of the pad-room door, so Earth must take its old place on that plate before Water can re-freeze the pool for Fire.

## Plan (before any JSON)
Lower hall A (spawns, lava mat pit under a chute). Upper level: west corridor (stairs from A, freeze pad at the dead west end, 4-wide pool under a one-tile roof, door R on heavy plate H), gate G (on mat M), east hall B (stone on H beside the chute mouth, exits).
1. Fire stands in the lava under mat M: G opens, trapdoor D (inverted on M) shuts.
2. Water climbs to the pad, freezes the pool; Earth crosses on ice; Water swims; both pass R (open: stone on H) and G into B.
3. Fire steps OFF the mat (G shuts behind the others — the counter-intuitive step): D opens.
4. Earth pushes the stone off H into the chute: it falls onto the lava, floats on M: G open for good, D shut, R shuts (H empty).
5. Earth stands on H (covers the stone's old job): R opens; Water goes back through G, R, swims to the pad, freezes.
6. Fire climbs, crosses the ice, R, G into B. Water follows. All home.

## What passes
level.json validates; the solution runs and wins in 18.7 s; co-op necessity checks pass for all three.

## What fails
Nothing in check, but 18.7 s is under the 20 s floor: the level needs another phase of puzzle (not walking). No shortcuts, gems, NOTES.md, recovery.mjs yet.

## Next
Design the extra phase (ideas: Water must also go to the hall and come back through the pool door; or a second use of the stone/post). Then gems, shortcuts, NOTES, recovery.

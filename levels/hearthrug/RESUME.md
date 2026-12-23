# Hearthrug — resume notes

## Design (two sentences)
Fire, Water, Earth. Fire's weight on a lava rug is an airlock switch (on: the gate open and the pool door shut; off: the reverse), and the only thing that can take his place is the stone, which falls onto the rug down a chute whose trapdoor his own weight holds shut, and only while Fire and Water both wait on the airlock plates; so Fire works the airlock to pass Water west and Earth east, then gives the rug up for good, walks the long way round over Water's ice into the airlock, and Earth drops the stone to let them out.

## Plan (before any JSON)
Lower hall A (spawns, lava mat pit under a chute). Upper level: west corridor (stairs from A, freeze pad at the dead west end, 4-wide pool under a one-tile roof, door R on heavy plate H), gate G (on mat M), east hall B (stone on H beside the chute mouth, exits).
1. Fire stands in the lava under mat M: G opens, trapdoor D (inverted on M) shuts.
2. Water climbs to the pad, freezes the pool; Earth crosses on ice; Water swims; both pass R (open: stone on H) and G into B.
3. Fire steps OFF the mat (G shuts behind the others — the counter-intuitive step): D opens.
4. Earth pushes the stone off H into the chute: it falls onto the lava, floats on M: G open for good, D shut, R shuts (H empty).
5. Earth stands on H (covers the stone's old job): R opens; Water goes back through G, R, swims to the pad, freezes.
6. Fire climbs, crosses the ice, R, G into B. Water follows. All home.

## What passes
level.json validates; solution wins in 20.8 s (airlock version); co-op necessity checks pass.

## What fails
Nothing in check. ? note: the chute's latch hatch can be held (skips nothing: it only leads into the pit). No gems, shortcuts, NOTES, recovery yet. Length 20.8 s (aim 30).

## Next
Gems via tools/gem-spots.mjs; shortcuts (doorstop at both doors, Earth-less, pool jump); NOTES.md; recovery.mjs; meta.json; ideas.mjs key.

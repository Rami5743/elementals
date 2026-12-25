# RESUME — drag_shoe (4p, motor off, order 484)

## Design
A crate (the shoe) stops a rolling stone and is a brake that stays; it can only be taken back from the
grating under it, by the next brake. Full design in DESIGN.md.

## What passes
Design written. Probes: stone parks against a crate and does not push it; jumping up through a grating
under a crate puts it on your head and leaves you standing on the grating.
level.json validates (generator in the scratchpad, drag_shoe/gen.mjs).

## What fails
Solution scripts crash: predicates passed bare to until().

## Next
Fix the script predicates; run check; trace the stone's resting place at the shoe.

# Pontoon — resume notes

**Design (two sentences).** A crate and a boulder float in a long water channel; a float can only be
pushed by someone standing beside it, so in a thawed pool only Water can move the crate and nobody can
move the boulder, while freezing the pool (Water on the freeze pad, far from the channel) lets anyone
walk the ice and Earth push the stone. Floats cannot leave the channel (they sit 2 px low, a lip at the
bank) and cannot pass each other in it, so who moves which float, in which state of the pool, and in
which order, is the whole puzzle. Group: Fire + Water + Earth (3p, motor off), order 262.

Coined idea key (planned): `float-pushed-only-by-the-wader`.

## Status
- Design written; no JSON yet beyond the scaffold.
- Next: probe that (1) Water standing in a pool pushes a floating crate, (2) a float cannot be pushed
  onto a flush bank, (3) Earth on the frozen pool pushes the floating boulder, (4) which triggers may
  target a pool.

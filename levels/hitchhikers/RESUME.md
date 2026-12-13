# Hitchhikers — resume

**Design.** Water + Earth + Air: Air glides across a sludge chasm and picks up Earth (high ledge)
and then Water (low ledge) in flight; the stack is dealt from the top, so Water, who hops off onto
her freeze-pad island to ice the far lake, has to board last. A rope that lifts Air only under both
of them forces a single flight; Earth's scale lays the bridge that brings Water off her island.

**Passes.** level.json validates; every spawn is safe.

**Fails.** Solution: `water could not reach x=16 (at 12.66)` — the one-tile step from the corridor
up onto the lower ledge.

**Next.** Hop the step in Water's script, then tune the glide pickups.

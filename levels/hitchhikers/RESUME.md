# Hitchhikers — resume

**Design.** Water + Earth + Air: Air is a bus through three 1.54 thermals; in a thermal the TOP
rider's feet always settle level with the column's top, so only the top can step off or on, and
each stop's exit wall lets the bus leave only once someone is off. Water's pad is at stop 2,
Earth's scale at stop 3, so Earth must board first (bottom) and Water last (top). A rope that lifts
Air only under both of them forces a single trip.

**Passes.** `node kit.mjs check hitchhikers`: No problems, solved in 26.5 s (par 55 s), 3/3 gems, idle tests pass. Clock 1080 ticks; the gem route uses ~855 after Air leaves the turbine.

**Fails.** Nothing in check. Not done: shortcut scripts (wrong order, single riders), recovery.mjs,
NOTES/meta, novelty; under 30 s.

**Next.** Shortcut scripts that prove the exit walls and the order; recovery.mjs; NOTES and meta.

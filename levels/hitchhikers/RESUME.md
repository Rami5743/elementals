# Hitchhikers — resume

**Design.** Water + Earth + Air: Air is a bus through three 1.54 thermals, and in a thermal the top
rider's feet settle level with the column's top, so only the top of the tower can step off into a
stop's nook or step on. Water's pad is at stop 2 and Earth's scale at stop 3, so Earth boards first
and Water last; a rope that lifts Air only under both of them forces a single trip, and the warm air
blows for 20 s after Air passes the turbine.

**Passes.** `node kit.mjs check hitchhikers`: No problems, solved in 26.0 s (par 55 s), 3/3 gems,
idle tests pass, two shortcut scripts fail for the designed reasons (one `?` note, answered in
NOTES). `node levels/hitchhikers/recovery.mjs`: 4/4 mistakes recover with no death.
`node tools/novelty.mjs hitchhikers`: PASS (invented), coined `thermal-stop-serves-only-the-top`.
`node tools/audit.mjs --fast`: ok.

**Fails.** Nothing.

**Next.** Finished. Under 30 s by design; NOTES.md says which further phase was tried and why it
was dropped. Only player feedback would change it (the clock could be tightened from 1200 ticks if
groups find the run too easy).

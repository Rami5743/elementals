# RESUME — turnover (2p, Earth + Air, motor ON, order 164)

**Design.** Air reaches the clock turbine (opens the far gate and the hatch for 8 s) only from
Earth's head, and Earth crosses the pit only riding Air's head, so the stack turns over inside one
run-down; the stone that must hold the exit hatch also only crosses on Air's head and only Earth can
load it, so the stone goes first, Air flies home on the wind, and Earth crosses last.

**Passes:** `node kit.mjs check turnover` — No problems, 28.0 s (par 75 s), 2/2 gems, co-op checks,
4 shortcut scripts fail for the intended reasons. `node tools/novelty.mjs turnover` — PASS
(invented, `ladder-then-passenger`, added to tools/ideas.mjs). `node tools/audit.mjs --fast` — ok.
NOTES.md and meta.json written.

**Fails:** nothing. Known limit (in NOTES): missing the first run with the stone on Air's head costs
a restart.

**Next:** done unless review asks otherwise; generator lives in the scratchpad (turnover/gen.mjs).

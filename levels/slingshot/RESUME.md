# RESUME: slingshot (4p, motor ON, order 436)

## Design
A double throw (three stacked, each jumping off the one below mid-jump) reaches 9.6 tiles without
Air in the stack and 10.6+ with her, and the gallery is 10 up; nothing lifts Earth and the gale is
run by Air from the top, so Earth goes up first (Air under him) and Air second; Air's gale lifts the rest.

## What passes
check: no problems (24.6 s, par 50 s, 4/4 gems, 3 shortcut scripts fail for the right reasons).
recovery.mjs: 3/3 mistakes recover and win. novelty: PASS (invented). audit --fast: ok.
Throw windows (scratchpad probe): Earth's 275 timing pairs (17/21-tick spreads), Air's 374 (22/22),
no-Air 0. Generator: levels/slingshot/gen.mjs (edit it, not level.json).

## What fails
Nothing. Under 30 s: NOTES.md names the further phases tried and why they were not puzzle.

## Next
Done once build.mjs and catalog.mjs have run and everything is committed and pushed.

# RESUME: hourglass_well (4p, motor off, order 434)

## Design
A one-wide well is a queue: in at the top, out at the bottom, and when the foot walks out everyone
above sinks a storey onto the next plate. Earth at storey 3 runs Fire's lift and at storey 2 opens
Water's door, and Fire must first light the torch from a partner's head, so Water goes down, douses
the flames on the warm draught, and is flown back up by Air to floor the second load (Water, Air, Earth).

## What passes
check: no problems (43.6 s, par 90 s, 4/4 gems, 3 shortcut scripts fail as they should).
recovery.mjs: 3/3 mistakes recover and win. novelty: PASS (invented). audit --fast: ok.
Generator: levels/hourglass_well/gen.mjs (writes level.json; edit it, not the JSON).

## What fails
Nothing. (build.mjs and catalog.mjs run at publish.)

## Next
Done unless review asks for changes. The two ? notes (held doors) are answered in NOTES.md.

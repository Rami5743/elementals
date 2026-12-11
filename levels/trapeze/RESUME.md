# Trapeze: resume notes

## Design
Fire + Air, motor on. They start beside the exits, but the gate's torch is in Fire's corridor on the far side: Fire carries Air down a hole and west along a lava tunnel, Air holds a turbine to lift him to his corridor, then Fire's weight on one rope pan lifts Air on the other while lowering him into mid-air, and he crosses back by walking off his pan onto Air's head as she glides beneath (a mid-air catch); last, he wades her over the lava to the exits.

## What passes
Finished. `node kit.mjs check trapeze`: no problems, 25.3 s, par 55 s, 2/2 gems, four shortcut scripts fail for the right reasons. `node tools/novelty.mjs trapeze`: PASS (invented), new key counterweight-is-the-passenger. audit --fast: ok. build.mjs and catalog.mjs run.

## What fails
Nothing.

## Next
Nothing required. Possible polish: a retry for a missed catch (currently a miss is a death and a restart).

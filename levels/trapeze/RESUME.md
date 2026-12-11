# Trapeze: resume notes

## Design
Fire + Air, motor on. They start beside the exits, but the gate's torch is in Fire's corridor on the far side: Fire carries Air west through a lava tunnel, she climbs onto her shelf from his head and holds a turbine for his lift; then Fire's weight on one rope pan lifts Air on the other while lowering him into mid-air, and he crosses back by walking off his pan onto Air's head as she glides beneath (a mid-air catch); last, he wades her over the lava to the exits.

## What passes
Fixes for HOLD.md (2026-12-11): a missed catch now lands Fire alive in his own lava (the chasm floor opens into the tunnel) and is retried in place (`node levels/trapeze/recovery.mjs`: three cases, all win); the catch window is 1.7 to 1.9 s (was 1.1). `check`: no problems, 28.4 s, par 60 s, four shortcuts fail for the right reasons. Novelty PASS (invented).

## What fails
Nothing.

## Next
Nothing required.

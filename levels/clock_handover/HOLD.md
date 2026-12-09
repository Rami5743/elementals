# HOLD — clock_handover

Reworked at the coordinator's request; one of the two asks is not met, so the level stays on hold.

1. **Done.** Air's lift-keeping is strictly needed. Her lift clock is now a turbine beside the lift's
   foot (220 ticks after she lets go). A single-touch race, with Fire and Water already standing in
   the lift when Air touches it once, leaves the leading runner about nine tiles short when drop 1
   blows again (about 90 ticks, 1.5 s late); scripted as a shortcut that fails.
2. **Partly done.** Keepers now do more than press: the last drop stills only on two clocks at once,
   which fixes the vault order (Air first on Water's and Fire's, Water on Fire's and Air's), and Fire
   ends by winding his own clock and racing it while Air keeps hers (second motor beat, 1.5 s slack).
   But the solve is **27.0 s** with no gem on the critical path: short of the ~35 s asked for and of
   the original 30 s floor.

check: No problems. novelty: PASS (invented). audit --fast: ok. recovery.mjs: 5/5 win.
Next idea for length, not attempted: move Fire's lava up into the pool room so his final race runs
through two drops (estimated +3 s only).

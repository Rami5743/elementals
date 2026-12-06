# RESUME — crossed_hatches (3p, Fire + Water + Air, motor off, order 291)

**Design.** Every way down is a hatch somebody else must open. Fire's lamp opens Water's
trapdoor. Fire's flames lie at the end of a lava tunnel only he can walk, so Water goes down first
and puts them out by jumping into them from the pocket underneath. Fire then rides a gale past the
torch and back into the hall. Air, standing in her mist seat, opens the tunnel both times (the seat
also shuts Water's sluice). Air's hatch needs two keys at once: the torch, and Fire standing at home.

**Passes:** `check` reports no problems, 3/3 gems, 25.0 s. Five shortcuts fail for the intended
reasons, and both ? notes are answered in NOTES.md. Novelty passes as invented
(`hatches-cross-the-liquids`), and `audit --fast` is ok (1 barrier). The build and catalog output
are committed.

**Fails:** solve time is 25.0 s, under the firm 30 s floor. The coordinator will not merge it.

**Next: the extra phase (planned, not built).** Give Air a flames hatch that Water opens from
below. This also shows the douse-from-below rule in play.
- Put a block of flames in the hall floor at x 15, over Water's crawl.
- Under it, open a 2-tall cell (15,10)-(15,11) with a one-way grating at (15,12) for Water to jump
  from.
- Below the grating, a shaft leads to a mist landing at (15,17). A passage along rows 15-16 then
  runs left into Air's room.
- Air stands on the flames, Water jumps into them from the grating, Air drops onto the grating,
  presses Down, and falls to her room.

**Restart trap to solve first.** If Air goes down early, nobody can sit in the hall seat for Fire's
second tunnel trip. Fix: put a second mist seat in Air's room, wired to the tunnel gate only (not
to the sluice), so Air can open the tunnel from below. The torch-and-home hatch at x 1 then has no
job. Either delete it and wire the torch to something Fire's loop must still unlock, or keep it as
Air's final exit route.

**After building:** rewrite the scripts (Water walks back from the pocket to x 15 after Fire is
home), re-check that no rider can get onto Water's head in the new 2-tall cell, then run `check`,
novelty, audit, build and catalog.

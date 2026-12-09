# RESUME — clock_handover (3p, motor)

## Design
Fire + Water + Air. Three gales, three clocks. Each clock is a timed button in a one-deep pit of its
owner's liquid against a wall (mist = Air, water = Water, lava = Fire); a fresh press winds it full.
lift (start hall -> top corridor) runs on Air's clock only. drop1 (corridor -> pool room) is an
inverted gale that blows (blocks) unless Air's or Water's clock runs. drop2 (pool room -> exit hall)
blocks unless Water's or Fire's clock runs. A gale that is off is the way back, so nothing traps.
Air keeps the lift for Fire+Water, then winds once more and races it up (motor: 95 ticks slack of
300); Water keeps drop1 for Air and drop2 for Air+Fire; Fire keeps drop2 for Water.

## Passes
check: No problems, solved 25.3 s with the four-clock ring (A,W,F,A); drops sit under one-tile roofs, pits have rock lids.

## Fails
Still short (25 s, want 30+); no gems; no meta/NOTES/recovery/shortcuts yet.

## Next
second phase, gems, shortcuts, recovery.mjs, notes, novelty key.

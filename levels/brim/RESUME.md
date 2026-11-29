# Brim — resume notes

**Design (two sentences).** One lift, wired *inverted* to a plate hung over its shaft, rises until
whatever it carries touches the plate and then hovers there, so the top of the load always arrives
at the same height ("the brim") and each body or crate riding above you puts you one floor lower;
every time someone steps off, the lift climbs by that body's height. Fire + Earth must use the
order of the stack (who rides on whose head, who carries the crate, and who steps off first) to
deliver each of them to a floor the other cannot reach, with exits and gems on different floors.

New idea key: `load-height-sets-the-stop` (invented; to be added to tools/ideas.mjs).

## Measured so far (probe in scratchpad, not in the repo)
- Servo works: Earth aboard, plate at row 10, lift settles with the platform at 382 px
  (= plate bottom 352 + Earth's 30 px), jittering 1 px, plate flickering. Bodies: Fire/Water/Earth
  and the boulder 30 px tall, Air and the crate 28 px.
- So the top rider's feet are always 2 px above the floor of the row two below the plate: they step
  *down* onto that floor. Each body lower in the stack is 30 px further down: steps down 4, 6 px.

## Status
- [x] idea found and measured
- [ ] level.json
- [ ] solution
- [ ] check passes

## Next
Lay out the shaft and floors (1-tile-tall side openings alternate left/right so floors one tile
apart cannot be jumped between), decide the floor contents so that several rides in a forced order
are needed, then write level.json with a generator script in the scratchpad.

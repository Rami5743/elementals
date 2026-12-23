# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air glides Fire over a chasm nobody can jump; over the lava field beyond, Fire hops off into his own
lava and Air, still sinking at 1.6 px a tick, has to come down on his head, because lava is the only
floor out there and the far bank is out of glide range. Then Fire wades her across, and she hops off
his head onto the high far bank to open his way up (phase 2).

## Passes
- design written (this file + NOTES.md draft). Measured: Air glides 3.4 px/tick across, sinks
  1.6 px/tick, identical with Fire on her head.

## Fails
- no level.json yet (only the kit's scaffold).

## Next
- generator in scratchpad/handover/gen.mjs; lay out launch, chasm, lava field with mist wells
  (Air's safety net if the catch fails), far bank.

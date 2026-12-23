# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air glides Fire over a hole nobody jumps; past it the only floor is Fire's lava, so he steps off
early into a one-tile notch under an overhang and Air, sinking and unable to climb, has to come down
on his head. Around it: a route on which the stack turns over at every change of floor (lava ford,
dry shelf, mist ford, mist-to-lava seam, dry spot, thermal), and a far room where Fire's torch, Air's
turbine and a door torch Fire lights riding the hole's gale take them both up to the exit niche.

## Passes
- `node kit.mjs check handover`: no problems, 21.2 s, par 45 s, 2/2 gems, 5 shortcuts fail for
  the right reasons, no ? notes.
- `node levels/handover/recovery.mjs`: 5/5 mistakes recovered without a restart.
- `node tools/novelty.mjs handover`: PASS (invented), key glider-lands-on-the-passenger-she-dropped.
- `node tools/audit.mjs --fast`: ok (1 barrier, interlock).
- build.mjs and catalog.mjs run; committed and pushed.
- Measured: hop window 136 ticks (2.3 s) with Air braking beside the notch (75 if 2.5 tiles back);
  thermal clock slack ~100 ticks (1.7 s); Fire from the top of the thermal falls 62 px short.

## Fails
- nothing.

## Next
- done. Optional: `node kit.mjs solo handover` (never a design goal).

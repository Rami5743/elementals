# Resume: Handover (2p, Fire + Air, motor ON)

## Design
Air rides a walled thermal with Fire on her head and glides him over a hole; Fire drops into a
one-tile lava notch against an overhang and Air, sinking at 1.6 px a tick, has to come down on his
head, because out there lava is the only floor. After that: a far room where Fire lights a torch
(breeze), Air rides the breeze to the turbine (gale in the hole + door), comes back down onto Fire,
and the hole's gale lifts them both to the exit niche (Fire lights the door torch on the way up).

## Passes
- `check`: no problems, 20.2 s, par 45 s, 2/2 gems, 5 shortcuts fail for the right reasons.
- Hop window measured (scratchpad/handover/window.mjs): Fire may step off 0-128 ticks after the
  stack leaves the shaft (2.1 s) when Air brakes beside the notch; 85 ticks if she brakes 2 tiles back.
- Fire stepping off Air hovering at the top falls 62 px short of the notch.

## Fails
- nothing in check. Still to do: recovery.mjs, NOTES.md, meta.json, ideas.mjs key, novelty,
  hints, review checklist, audit, build, catalog.

## Next
- recovery.mjs (early drop, Air bails, Fire stands in the breeze, Air tries the door early).

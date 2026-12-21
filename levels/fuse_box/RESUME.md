# Fuse Box: resume notes

## Design
Fire + Water + Air. The lake is an airlock (freeze pad opens the near door, shuts the far one; let go, the ice burns out like a fuse), so Water can only cross behind Air, who holds the turbine key to the far door from inside, after Fire melts the ice in front of it; then everyone but Water comes back on the opposite pad sequence. Full design in DESIGN.md.

## What passes
`node kit.mjs check fuse_box`: no problems, 20.2 s, 2/2 gems (Fire's gem not placed yet), all partner tests pass. The turbine now sits in a pit of Air's mist under a wooden ledge, under the ice plug, with water beyond: after melting the plug Fire can only stand over Air's pit, so he has to go back out (two shortcut holes closed this way: Fire hopping in a notch so Air slips under, and Fire parking in the far doorway).

## What fails
Nothing in check. Still to do: Fire's gem, shortcut scripts, recovery.mjs, NOTES.md, meta.json, hints, par.

## Next
Re-measure the sprint/dive margins; Fire's gem via gem-spots; shortcut scripts (together-run, Air first, Water slipping out the far door).

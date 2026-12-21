# Fuse Box: resume notes

## Design
Fire + Water + Air. The lake is an airlock (freeze pad opens the near door, shuts the far one; let go, the ice burns out like a fuse), so Water can only cross behind Air, who holds the turbine key to the far door from inside, after Fire melts the ice in front of it; then everyone but Water comes back on the opposite pad sequence. Full design in DESIGN.md.

## What passes
`node kit.mjs check fuse_box`: no problems, 19.9 s (lake now eight pools, D0 330, checkpoint in the west hall), all partner tests pass. Three runs: Fire alone (melts the plug, walks back), Air to the turbine notch, then Air's sprint home into the thaw while Water dives in behind her on the turbine's run-down.

## What fails
Under 20 s (19.9). No gems, hints, shortcuts, recovery.mjs, NOTES.md or meta.json yet.

## Next
Measure the windows (entry, swap, final sprint, dive). Lengthen only through puzzle (consider a longer race with D0 retuned); gems via tools/gem-spots.mjs.

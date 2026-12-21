# Fuse Box: resume notes

## Design
Fire + Water + Air, motor on. The lake is an airlock on Water's pad (near door open only while she lets go, which starts a fuse-like thaw; far door only while she holds it), so Water can never let herself in: Fire melts the plug over Air's mist pit and must go back out, Air takes the pit's turbine (the far door's second key), and the last crossing is Air's sprint home into the thaw while Water follows on the turbine's run-down.

## What passes
`node kit.mjs check fuse_box`: no problems, 20.3 s, par 45 s, 3/3 gems, three shortcut scripts fail for the blocked reason. `node levels/fuse_box/recovery.mjs`: five mistakes, all won with no deaths. `node tools/novelty.mjs fuse_box`: PASS (invented). NOTES.md and meta.json written (DESIGN.md folded into NOTES.md).

## What fails
Nothing in the checks. Under 30 s (20.3): NOTES.md names the further phases tried and why they went.

## Next
Run tools/build.mjs and tools/catalog.mjs (and audit), commit, push.

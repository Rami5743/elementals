# Fuse Box: resume notes

## Design
Fire + Water + Air, motor on. The lake is an airlock on Water's pad (near door open only while she lets go, which starts a fuse-like thaw; far door only while she holds it), so Water can never let herself in: Fire melts the ice over Air's mist pit and must go back out, Air drops into the pit (its plate is the far door's second key), and the last crossing is Air's sprint home into the thaw once she has held the door for Water.

## What passes
`node kit.mjs check fuse_box`: no problems, 21.1 s, par 45 s, 3/3 gems, three shortcut scripts fail for the blocked reason. `node levels/fuse_box/recovery.mjs`: five mistakes, all won with no deaths. `node tools/novelty.mjs fuse_box`: PASS (invented). `node tools/audit.mjs --fast`: ok, one element barrier. NOTES.md (with review checklist and length line) and meta.json written. build.mjs and catalog.mjs run.

## What fails
Nothing. Under 30 s (21.1): NOTES.md names the further phases tried and why they went.

## Next
Done.

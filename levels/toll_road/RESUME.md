# Toll Road: resume

## Design
Two gates in one-tile tunnels, each needing a key held on both of its banks at once; Fire and Water walk round by their own liquid roads (lava between halls 0-1, water between halls 1-2), while Earth and the stone can only go through the gates. Fire's seats (two-deep lava holes) are both on the far side of their gates, so the crate and the stone, which start in the exit hall, must become stand-ins: the crate pushed into the far seat by Water, the stone brought BACK by Earth into the middle seat.

## What passes
level.json validates. Probes: a float pushed into a two-deep seat drops in and stays; the stone goes back through gate 1 and into seat s1; Fire's lava road works. Abstract BFS (scratchpad) says 28 moves, no dead states.

## What fails
solution.mjs is still the starter's: "solution.mjs has no scripts for this group".

## Next
Write the full solution (scripts per player with flags), then shortcuts, recovery.mjs, NOTES.md.

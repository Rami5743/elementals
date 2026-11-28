# Air Freight — resume notes

Branch `claude/levels-4p-b`, 4 players, motor off, `order` 357.

## Design

Air is the only vehicle between an upper plateau (start) and a lower hall across a sludge chasm.
Downhill, Air's glide carries one rider of any weight. Uphill, the only way is a 0.9 draught that
lifts Air (and at most Fire or Water riding it), never Earth. So Earth goes down exactly once, last.

## Built wiring

- `launch` door (tunnel, 2 high, so Air takes one rider) <- `helm` (heavy, Earth's one-high nook)
  OR `berth` (heavy, inside the boulder alcove, against the wall).
- `draught` fan (0.9, cols 36-37) <- `call` plate upstairs. Air returns along the roof crawl and
  drops down a tall shaft into a one-high corridor (nobody can climb or stack back into it).
- `alcove` door <- key1 + key2 + key3 below, required 3, latched. Only Fire, Water and Air can be
  below before Earth flies, so Air itself must stand on the third key, and Earth (the only one
  left upstairs) must call it home from the call plate before pushing the boulder onto the berth.
- Abstract model (probes/ferry2.mjs, probes/dead.mjs): 20 moves, 0 dead-end states, also when Air
  carries Fire or Water back up.

## Status

`kit.mjs check` passes: No problems, 41 s, 4/4 gems. Next: shortcut scripts, NOTES.md, meta.json,
novelty, build, catalog. probes/ holds the map generator (writes level.json) and the abstract solver;
remove it before the final commit.

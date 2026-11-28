# Air Freight — resume notes

Branch `claude/levels-4p-b`, 4 players, motor off, `order` 357.

## Design (in progress)

Air is the only vehicle between an upper plateau (start) and a lower floor across a sludge chasm.
Downhill, Air's glide carries anyone (Earth included). Uphill, the only way is an Air draught
(strength 0.9) that lifts Air alone or Air carrying Fire or Water, never Earth. So Earth and the
boulder only ever go down, and every heavy plate on the upper plateau must be served before the
last heavy thing leaves it.

Abstract solver: scratchpad `ferry.mjs` / `sweep.mjs` (BFS over wirings of fan, launch door and exit
door to the plates pU/lU/pD/lD). Not yet built.

## Status

Scaffold only (`kit.mjs new`). Do not publish.

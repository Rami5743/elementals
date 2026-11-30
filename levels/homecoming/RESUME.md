# RESUME — homecoming (WIP, branch claude/levels-4p-c)

State (milestone 3): 14-move wiring, Air is the doorman for Fire; check passes at 23.9 s.
- `node kit.mjs check homecoming` reports "No problems. Ready to pack." (4 players, 15.5 s, 4/4 gems,
  all four pass the idle-at-exit necessity test).
- `node tools/novelty.mjs homecoming` prints `PASS (invented): home-plate-circuit` (idea coined at the
  end of tools/ideas.mjs; meta.json order 363, core every-doorstep-is-a-switch).

Design: each exit's plate covers its whole bay, doorway included, and each bay sits behind its
owner's liquid in a one-tile tunnel, so a plate is held exactly while its owner is home.
Fire's door <- Water home OR Air hovering on the roof plate (fan 0.9); Water's door <- Fire home;
Earth's door shut while Water home; Air's door shut while Fire or Earth home. Earth starts at home.
Eleven moves; Earth, Fire and Water each have to leave home once (abstract model in the agent
scratchpad, homecoming/search.mjs and starts.mjs: no dead states, each player needed).

Still to do:
1. Solve time is under the required 30 s. Lengthen with puzzle, not walking (e.g. a richer wiring
   from search.mjs with a second stand-in, or the 12-move start, made sound for necessity).
2. Shortcut scripts: a doorstop in a doorway (a body overlapping the doorway by under 2 px holds a
   door without pressing the plate), a tower to the roof plate, Air stepping into Water's bay.
3. NOTES.md (five sections + Kinship), then build.mjs and catalog.mjs, delete this file.

# RESUME — Hot Foot (`hot_foot`), 3 players (fire+water+earth), motor on, order 266

State: level.json + solution.mjs pass `node kit.mjs check hot_foot` (30.5 s, 3/3 gems).
Generator: agent scratchpad `lvl266/gen.mjs` (not in repo; level.json is the source of truth now).

## Design (v2)
- Core: every ice block bears 20 ticks of Fire contact in all, ever; a full run over one-tile
  blocks costs 17. So Fire crosses each ice run once and can never stop on it.
- Lower run A (west->east, door at its EAST end, needs boulder on scale + timed button 112 in the
  east hall on a trapdoor). Upper run B (east->west, door at its WEST end, timed button 104 at the
  top of the west tower on a trapdoor). Each timer is shorter than the run: Fire starts first.
- A's west mouth is a 2-tile pit under a one-way lid: nobody climbs out, so A is one-way.
- Trap: Fire out by B eastward (door behind = easy) leaves no way home (B spent, A one-way).
- Water: freeze pad for Earth's high road (pool + mud), presses B twice (Fire, then Earth).
- Earth: high road, pushes boulder along the loft into the hole onto the scale, presses A,
  comes home over B (Earth can wait on ice). Fire melts the ice wall so Earth reaches the shelf.

## Remaining
1. Shortcut scripts (Fire waits for the door; Fire takes the high road; Fire out by B).
2. NOTES.md, meta.json, coin key in tools/ideas.mjs, novelty PASS (invented).
3. build.mjs + catalog.mjs, final commit (delete this file), push.

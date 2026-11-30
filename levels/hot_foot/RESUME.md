# RESUME — Hot Foot (`hot_foot`), 3 players, motor on, order 266

State: skeleton only (the kit's scaffold). Nothing designed in level.json yet.

## Plan

- Core idea to coin in tools/ideas.mjs: **ice is a contact budget for Fire** — every ice block
  bears 20 ticks of Fire contact in all, ever, never reset. A bridge of one-tile ice blocks over
  sludge therefore carries Fire across at a full run exactly once (each block takes ~17 ticks of
  the 20); stopping, slowing or a second crossing melts the block under him and he dies (a reset,
  never a soft-lock). Partners walk the ice freely.
- Group: fire + water + earth.
- Puzzle: Fire's crossings are the scarce resource; the others' jobs decide which bridge Fire
  can spend when, and nobody slower may be in front of Fire on the ice.
- Probe/generator scripts live in the agent scratchpad (lvl266/), not in the repo.

## Next steps

1. Probe Fire's per-block contact at full run on 1-wide ice blocks.
2. Write the generator, level.json, solution.mjs, NOTES.md, meta.json (order 266).
3. Coin the key in tools/ideas.mjs; novelty must say PASS (invented).
4. check / build / catalog, final commit (delete this file).

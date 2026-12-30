# Level nights with three standing builders

From 2026-12-30 every evening's level night (Monday included, always by the surplus rule) is run
by **three standing sessions, one per player count**, each building its own chain's levels one
after another, itself, with no agents. A builder keeps what it learned about the kit, the physics
and the catalogue from one level to the next and from one night to the next, so it does not learn
the game again for every level, and the three never share a machine.

Everything in `ops/MONDAY_LEVEL_NIGHT.md` about *what* a level is still holds: the `new-level`
skill and its references, the chains and `order` bands and the OFF/OFF/ON motor cycle (§1),
merging (§3), a stuck level decided rather than frozen (§4½), "Who may steer you", the rules that
hold all night. What changes is *who* builds: no `Agent` calls, no worktrees, no heartbeat over agents.

## The night of one builder

Window 20:00 to 00:04 Israel time. Your chain (2p, 3p or 4p) is in your scheduled prompt.

1. `cd /home/user/elementals && git checkout main && git pull --ff-only origin main && git push origin main`.
   If the push fails, build nothing and say so.
2. **The gate**, as in "The surplus test": read your own newest `rate_limit_event`
   (`list_events` on your own session, kinds `["rate_limit_event"]`, limit 100, the LAST element),
   `surplus = (1 - (resetsAt - now)/604800) - utilization`. Not positive: one line with both
   numbers, and stop. The three builders share one allowance; each reads it for itself.
3. A chain branch with commits not in main (`claude/levels-<n>p`) is an unfinished level: finish it
   first, from its `RESUME.md`.
4. Build levels one after another by the `new-level` skill, the next motor setting of your cycle
   each time (count your chain's levels in `ops/night-log.tsv` and restate the counter). Skip what
   you already know: the skill's references, `catalog/PHYSICS.md` and the engine facts need reading
   only once per session, and again only when `git log` shows they changed. Read the BRIEF of your
   player count again before each level, since the other chains change the catalogue.
5. Save twice per level, on your chain branch, with `RESUME.md`: when `level.json` first validates,
   and when `check` is clean. Then merge into main yourself by §3 of MONDAY_LEVEL_NIGHT.md
   (regenerate `index.html` and `catalog/` on conflict, keep both sides of `tools/ideas.mjs`),
   `node kit.mjs check <id>`, push `main` and `main:gpt`. If a push is refused because another builder
   pushed first: pull, regenerate, check, push again.
6. After every level: **the gate again**. Not positive: stop starting levels.
7. At 00:04 or when the gate closes: finish the level in hand (never stop one in the middle), merge,
   push, append your line to `ops/night-log.tsv` (date, your chain, levels with the minutes each took,
   motor settings, utilization at the gate and at the end), and write the owner a short summary in
   Hebrew: each level's name translated and its idea in a line, and anything stuck or dropped.

The three lines of one night in `night-log.tsv` may conflict when pushed: keep all of them.

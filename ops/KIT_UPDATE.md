# Daily kit check: is there a newer level kit on the game's site?

The game's author publishes the level kit (`kit.mjs`, its types, its docs and examples) on the game
site, and updates it without notice. This repo's levels have to pass under the simulation the game
actually runs, so the owner asked (2026-12-05) that every evening's routine **start** by checking
for a new kit and taking it when there is one.

It runs in the standing host before anything else that evening, woken by its own scheduled task,
`trig_011mV6eNTQxQ973bkP69q3jR` ("Elementals daily kit check"), at 17:11 Israel time every day —
before Monday's night at 17:39 and every other night at 19:51.

## The check — one command, and usually the end of it

```bash
cd /home/user/elementals && git checkout main && git pull --ff-only origin main
node tools/kit-update.mjs
```

- **Exit 0, `kit unchanged`**: say that in one line and stop. Nothing else to do.
- **Exit 1, `kit check failed`**: the site or the network failed. Say so with the message and stop;
  tomorrow's check tries again. Never guess at a kit by other means.
- **Exit 10, `KIT CHANGED`**: go on below.

`tools/kit-update.mjs` downloads the game page, its bundle and the kit's zip with curl, unpacks the
zip into a fresh temporary folder, and compares the kit's own files (`kit.mjs`, `kit.d.mts`,
`AGENTS.md`, `GEMINI.md`, `README.txt`, `docs/`, `examples/`, `types/`) byte for byte. It never runs
what it downloaded, and it never touches `kit.config.json`, which is this repo's.

Since the kit build of 2026-12-08, `kit.mjs` carries its own files and rewrites any that differ
before every command — including the root `CLAUDE.md` (to `@AGENTS.md`) and
`.claude/skills/elementals-level/`. So this repo's own instructions live in `.claude/CLAUDE.md`,
which the kit does not touch: edit them there, never in the root `CLAUDE.md`. Never run
`kit.mjs update` or `kit.mjs init`; this check is the only way a kit comes in.

## Taking a new kit

```bash
node tools/kit-update.mjs --install
```

### After installing

1. **Check every level** under the new simulation. All of them, not a sample:
   ```bash
   for d in levels/*/; do id=$(basename "$d"); [ "${id:0:1}" = _ ] && continue
     node kit.mjs check "$id" | grep -q '^No problems' || echo "BROKEN: $id"; done
   ```
   Then `git status --short levels/*/replays`. Unchanged replays mean the simulation did not move
   for anything built so far, and the packed bundles are still good. Changed replays mean it did:
   run the full `node tools/build.mjs` (no `--fast`), which repacks every level, so a player's
   imported bundle replays under the game's own simulation.
2. **A level that no longer passes** is fixed if the fix is small and clear (a renamed export, an
   import, a tile the new physics now treats differently). If it is a design question, leave it,
   and name it with what `check` printed in the report. Never delete it.
3. **`node tools/physics.mjs`**, and commit `catalog/PHYSICS.md` if it changed — it is measured
   from the simulation, and a kit change can silently invalidate it.
4. **Read what the docs say now**: `git diff docs/ AGENTS.md`. New mechanics, new fields, new
   commands and changed rules go into the `new-level` skill (`.claude/skills/new-level/`) — a rule
   into `SKILL.md`, a measured behaviour into `references/engine-facts.md`. Measure before you
   write a number: the docs say what is meant, `engine-facts.md` says what the simulation does.
5. `node tools/build.mjs --fast` (or the full build, per step 1) and `node tools/catalog.mjs`,
   commit everything as one "Update the level kit from the game site" commit that says what the
   kit changed and what it broke, and push `main` and `main:gpt`.
6. **Report** to the owner's working session in one paragraph: the level format before and after,
   what is new, how many levels pass, which do not and why, and what changed in the skill.

## Rules

- Never edit `kit.mjs`, `kit.d.mts`, `types/` or `docs/` by hand: they are the game's, and only
  this check replaces them.
- Never hold a new kit back because levels fail under it: the game already runs it, so those levels
  are already broken for players. Taking the kit is what makes the failure visible here.
- A new night does not start until the kit is in: if this check is still running when a night's
  wake arrives, that wake waits for this turn to end, which is what should happen.

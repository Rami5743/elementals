# Elementals Level Kit: instructions for AI agents

You are helping a player make a new level for **Elementals**, a 2–4 player co-op puzzle platformer (Fire, Water, Earth, Air). A finished level is a folder with the level file, a solution script for every supported group of players, the recorded replays and design notes, all passing `node kit.mjs check`. The player plays it in the game and may send it to the game's author for consideration.

Everything runs locally with Node.js 20 or newer. There is nothing to install. `kit.mjs` contains the game's real simulation, so what passes here plays exactly the same in the game.

## Read first

- `docs/MECHANICS.md`: elements, movement numbers, and the design rules learned from the 65 built-in levels. **Read it before designing.**
- `docs/LEVEL_FORMAT.md`: the level JSON (tiles, every entity type and field, wiring).
- `docs/SOLUTIONS.md`: how to write solution scripts, debug them and probe the physics.
- `examples/`: four built-in levels with their solutions and design notes. `node kit.mjs show l05_box_relay` and read `examples/l05_box_relay/` to see a complete level.

## Commands (run from this folder)

```
node kit.mjs new "Level Name"     # levels/<id>/ with a small working level to build on
node kit.mjs show <id>            # the map with a ruler and every entity with its wiring
node kit.mjs check <id>           # validate, run the solutions, record replays, run the tests
node kit.mjs solo <id> [--write]  # the solo test: can one player finish each group alone?
node kit.mjs play <id>            # open it in the game in the browser (a play link)
node kit.mjs pack <id>            # check, then write packed/<id>.elementals.json
node kit.mjs list                 # levels and examples
node kit.mjs update               # get the latest kit from the game (your levels stay)
node kit.mjs init                 # write this kit's files again from kit.mjs
```

`kit.mjs` carries all the other kit files (this one, `docs/`, `examples/`, `types/`, `.claude/skills/`) and writes any that are missing or out of date before each command, so a folder holding only `kit.mjs` is a whole kit. Run `node kit.mjs update` at the start of a session: the game changes, and a level checked with an old kit may not play the same.

## Where you are working

- **On the player's computer:** `play` opens the level in their browser.
- **In a cloud session** (Claude Code on the web, Codex cloud and the like): there is no browser to open, so give the player the link `play` prints (also in `levels/<id>/play-link.txt`); opening it adds the level to My Levels in their game. Nothing in the session survives it except what you commit and push: commit `levels/` (and `packed/`) and push after each step that works. If `update` can't download, the environment's network settings have to allow the game's address (`game` in `kit.config.json`): tell the player.

## Workflow

1. **Agree on the idea** with the player: which groups (e.g. Fire + Water, or Fire + Water + Earth), the mechanic or "aha" at its heart, the difficulty. If they leave it to you, propose one short concept and go.
2. `node kit.mjs new "<name>"`, then design the level in `levels/<id>/level.json`. Plan on paper first: each player's job, why nobody else can do it, and how the barriers stop shortcuts. Run `show` often to see the map.
3. Write `levels/<id>/NOTES.md`: (1) the intended solution, (2) each player's role, (3) why each player is necessary, (4) the main insight, (5) likely failures and how players recover. The game's author reads these notes when reviewing.
4. Write `levels/<id>/solution.mjs`: a solution that plays the level the intended way, for **every** group in `supports`, taking every gem within par. Write it as each player's steps, like the starter (`companions`, see "Computer partners" in `docs/SOLUTIONS.md`): the same steps then also play as computer partners for someone alone, and `check` tests them with a slow or absent-minded partner. Plain scripts (`scripts`) work too, but give no partners.
5. `node kit.mjs check <id>` and fix every ✗ problem. Treat ! warnings seriously: they usually mean a shortcut, or a gate open too briefly for people to make it. Think through every ? note: each names a gate someone can hold open with their head, the shortcut players find most often in kit levels (see "Gates can be held open" in `docs/MECHANICS.md`). If a script fails, the level may be wrong, or the script: trace it, probe the physics, and fix whichever is wrong.
6. **Look for shortcuts yourself, and prove they fail.** The checks catch a player who is never needed and barriers jumpable from the floor, but not everything: could someone jump from a partner's head, hold a gate up, carry a crate over, glide past, stand on a plate instead of the boulder, ride a lift beside the cargo? Where a shortcut must not work, block it, say how in NOTES.md, and add a script that tries it to `shortcuts` in solution.mjs (see "Shortcuts that must fail" in `docs/SOLUTIONS.md`): `check` fails if it works.
7. **Solo test (optional, after the level is finished).** Elementals is a co-op game: design every level for players working together, and **never plan, change or simplify a level so that one player could finish it alone**. Solo is only a by-product: once the level is done, `node kit.mjs solo <id>` checks whether one player could also finish a group by switching between the characters, and `--write` records the groups that happen to pass in level.json (`"solo"`), so the game's Solo mode can offer them. A level with no `"solo"` (the default) is co-op only, and that is fine. Never write `"solo"` by hand: `check` fails if a listed group doesn't pass. See "The solo test" in `docs/SOLUTIONS.md`.
8. `node kit.mjs play <id>` so the player can try it (it opens the browser; the link is in `levels/<id>/play-link.txt`). Adjust with their feedback and check again.
9. When the player is happy: `node kit.mjs pack <id> --author "<their name>"`. They import `packed/<id>.elementals.json` in the game (Main menu → My Levels → Import file). In a cloud session, commit and push it, and give them the play link again: it carries the level and its solutions too.

## Rules

- Only edit files in `levels/` (and your own probe scripts). Don't change `kit.mjs`, `kit.d.mts`, `types/`, `docs/`, `examples/` or this file: the game uses its own copy of the simulation, so changes there won't carry over, and the kit writes its own files back from `kit.mjs`.
- A level is done only when `check` reports **no problems** for every supported group.
- The solution must play the level as intended, not through a loophole. If your script finds an easier way than the design, the design has a hole: fix the level.
- Ids are lowercase with `_`; ids starting with `t` or `l` and a digit are reserved.
- Keep it fun for people: comfortable jumps, readable layout, recoverable mistakes, a clear idea. See "What makes a good level" in `docs/MECHANICS.md`.

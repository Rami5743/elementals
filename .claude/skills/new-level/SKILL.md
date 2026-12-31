---
name: new-level
description: Design, build, verify and publish a new Elementals level in this repo. Use when the user asks for a new level, another level, one more level, a level for 2/3/4 players, a level with a particular element group, or a harder level. Takes the player count and a motor-challenge parameter (motor on = some precision or time pressure, motor off = nothing but thinking).
---

# Build a new Elementals level

A level is finished when `node kit.mjs check <id>` reports no problems for every supported group,
`node tools/novelty.mjs <id>` does not fail, and the level appears on the index page and in the
catalogue. Work on `main`; do not open a branch.

**The kit rewrites its own files.** Since the kit installed on 2026-12-08, every `node kit.mjs`
command first writes back any kit file that is missing or differs from its copy inside `kit.mjs`:
`AGENTS.md`, `CLAUDE.md` (reduced to `@AGENTS.md`), `README.txt`, `docs/`, `examples/`, `types/`,
`kit.d.mts` and `.claude/skills/elementals-level/`. Don't edit any of them; this repo's own rules
are in `.claude/CLAUDE.md`. Use this skill, not the kit's generic `elementals-level` skill, for
levels here. Never run `node kit.mjs update` or `init`: the daily kit check
(`ops/KIT_UPDATE.md`) is the only thing that changes the kit.

## 1. Settle the parameters

- **Player count** (2, 3 or 4) and, if the user named one, the element group.
- **Motor challenge: on or off.** If the user did not say, ask once — this changes the design, not
  just the tuning. See `references/difficulty.md`.
- Everything else is yours to choose.

## 2. Read what already exists

Read **`catalog/BRIEF-<n>p.md`** for your player count — it is the novelty bar for that count,
the next free `order`, the ideas already used there, the idea keys nobody there has touched, and
every level at that count in one line each. It replaces reading `catalog/LEVELS.md`, which is five
times the size and mostly about other player counts; open the full catalogue only to look at a
level the brief names. The older instruction, kept for when you need it, was to read the sections
of `catalog/LEVELS.md` for **this player count** — both this repo's levels and
the campaign's. That is the bar for novelty. `catalog/MAPS.md` has the maps of this repo's levels
if you want to see how a shape was laid out.

The rule the user set: **levels for the same player count must differ in their ideas.** A 2-player
level may be very close to a 3-player level; two 3-player levels may not be close to each other.

What has to be new is the *idea*, not the parts. Reusing ice walls, turbines, cracked floors,
heavy plates and the same liquids is free and always will be — nobody notices the props.

**Aim to invent an idea every time.** In order of what is worth having:

1. An idea that is in no level anywhere — something this simulation does that nothing has been
   built on yet. Add the key to `tools/ideas.mjs` when you coin one. This is the target.
2. An idea already in the vocabulary that no level of this player count has used.
3. Only if neither comes: a combination of old ideas that no level of this player count has
   together. This is the fallback, and NOTES.md should say what you tried to invent first.

## 3. Roll the ingredients

```bash
node tools/roll-features.mjs <players>
```

Before reading the roll, spend a minute on the question it cannot answer: *what could this level be
about that no key in `tools/ideas.mjs` describes?* Re-read `references/engine-facts.md` and look for
a behaviour nothing has been built on. That is the first thing to try every time.

The roll is the fallback. It gives an **idea** and a **twist**, drawn with a bias away from what
this player count has already used, plus two supports and a terrain, which are only ingredients and
are rolled for variety, not as a rule. It also prints every idea and core tag already taken here.
Re-roll as often as you like; swap anything you have a reason to swap, and say so in NOTES.md.

## 4. Design on paper, before any JSON

Write these down first:

1. **The core, in one sentence** — what a player could tell a friend after finishing. Then a short
   kebab-case `core` tag for it, and the two or three `ideas` (keys from `tools/ideas.mjs`) the
   level is built from. Check both against what this player count has already used: if the core is
   a rephrasing of an existing one, or every idea in the list is already together in one existing
   level, the design is not new yet.
2. **Each player's job**, and why no one else could do it.
3. **The forced order**, and why it is not readable off the map.
4. **The twist**: the step that is counter-intuitive — something must be undone, given up, used
   backwards, or done in an order that looks wrong.
5. **The plausible wrong plan** and the stateable reason it fails.

Hold the design to `references/difficulty.md`, which is a list of hard requirements, not advice.
The two that kill most drafts: **at most one element barrier in the whole level**, and **the
recorded solution has to run for at least 20 seconds**, with 30 as the mark to aim at (step 6). A corridor with one barrier per player is
the shape to throw away, however good the central idea is.

## 5. Build it

Read `catalog/PHYSICS.md` (the measured table: jumps, gaps, fans, rolling boulders, pulleys) and
`references/engine-facts.md` **before** writing tiles or a solution script. It is the measured
behaviour of this simulation, and most of it is not guessable; skipping it costs many wasted
check-and-fix loops. `references/building.md` has the practical recipe: the generator-script
pattern, the layout shapes that work, and the failures that come up every time.

```bash
node kit.mjs new "<Name>"      # scaffolds levels/<id>/
node kit.mjs show <id>         # the map with a ruler and every entity
node kit.mjs check <id>        # validate, run the solutions, record replays
```

Ids are lowercase with `_`; ids starting with `t` or `l` and a digit are reserved. Only edit files
under `levels/` (plus this repo's own `tools/`, `catalog/` and `index.html` at the publish step) —
never `kit.mjs`, `kit.d.mts`, `types/` or `docs/`.

## 6. Hunt your own shortcuts — and prove each one fails

Walk through the list below, write the answer in NOTES.md, and then **write the cheat as a script**
and put it in the group's `shortcuts` list in `solution.mjs`:

```js
sets: [{
  elements: ['water', 'earth'],
  scripts: { water, earth },
  shortcuts: [
    { name: 'Earth holds the plate itself', scripts: { water: waterWalksIn, earth: earthHoldsThePlate } },
  ],
}],
```

`levels/conveyor/solution.mjs` has two worked examples — the first proves that a group without
Earth cannot shift a boulder at all, the second that nobody hops one in a one-tile tunnel — and
`check` prints the reason each fails.

`check` runs each one for up to 6000 ticks and reports a **problem** if it finishes the level, so a
block that stops working later cannot pass unnoticed. Read the reason it gives when the shortcut
fails (`earth could not reach x=30`, `water died`): it has to be the thing you blocked, not a typo
in the cheat script — a shortcut that fails for the wrong reason proves nothing. Two or three are
usually enough: the ones a player would actually try first.

The cheats worth scripting, every time:

- Could somebody jump the barrier **from a partner's head**? That is a tile higher than any jump.
- Could Air **glide** past it, or reach a ledge nobody else can?
- Could a **crate or boulder** be used as the step you did not intend?
- Could a player **hold a gate open with their body** instead of the mechanism you built?
  Since kit 5, `check` lists every such gate as a **? note**: think each one through, and say in
  NOTES.md why it skips nothing or how you blocked it (sludge under the gate, an object-only
  plate, a latch) with a shortcut script that tries it.
- Does every barrier reach the **ceiling**? A 2-tile door under a 3-tile roof is a doorway.
- Is the way back **open** when it should not be, or shut when a player still needs it?
- Could a player **stand on the plate instead of fetching the weight**? A heavy plate reads the
  heaviest single thing on it and **Earth counts as heavy** — so "the boulder must hold this" is
  only true if Earth cannot stand there, and a plate that latches needs pressing only once.
- Could someone **ride the lift beside the cargo**? A two-tile-wide lift carries a player next to a
  boulder; make it one tile wide if the cargo must travel alone.
- Can the level reach a state where it **cannot be finished**? If yes, redesign — a mistake must
  cost time, never the level. Where a loss is possible anyway, place a `checkpoint` (two tiles tall
  from its `y`: for a post on a floor at row r, `y = r - 2`), and prefer machines a player can try
  again — a lift that comes round, a turbine that can be touched twice, a stone that can be sent
  back.

## 7. The novelty gate

```bash
node tools/novelty.mjs <id>
```

It reads `meta.json`'s `ideas` and fails only on ideas:

- every idea in the level is already together in one existing level of this player count, or
- there is no idea new here **and** no pairing of ideas that some level here does not already have
  together, or
- the `core` tag duplicates one.

Ingredient overlap is printed for context and is **never** a reason to fail. A level made of exactly
the same props as its neighbour is fine if the idea is somewhere else.

It also says *how* the level got through: `PASS (invented)` for an idea new to the vocabulary,
`PASS (new here)` for one no level of this player count had used, `PASS (recycled)` for a fresh
combination of old ideas. The third is allowed but is the weakest result — if that is where you
landed, say in NOTES.md what you tried to invent first and why it did not work.

- **FAIL** — change the idea or its combination. Do not reword the description to get past it.
- **REVIEW** — allowed; say in NOTES.md why the core is not the neighbour's core.
- The tool compares the tags you wrote. It cannot tell whether you tagged honestly, so still answer
  for yourself: *if someone played this straight after the nearest level, would it feel like the
  same puzzle?*

## 7½. Would it get into the game?

The game's author ports levels from this repository into the campaign, and leaves most out for a
handful of reasons that `check` and `novelty.mjs` cannot see: the action is a campaign level's
action, the order is not really forced, the idea rests on a rule nobody can see, the roles are
interchangeable, the level is bookkeeping or padding. **Go through
`references/review-checklist.md` once the level passes `check`**, answer each item to yourself,
and change the level wherever the answer is the wrong one — then the shortcut scripts, check, and
novelty again.

## 8. Publish

1. `levels/<id>/NOTES.md` — the format every level here uses: a one-line `**Introduces:** …`, then
   `## The intended solution`, `## Why each player is needed`, `## The insight`, `## Likely failures
   and how players recover`, `## Shortcuts that were closed`, and `## Kinship with the campaign`
   naming the nearest campaign level and what is different about this one.
2. `levels/<id>/meta.json` —
   `{ "order": N, "challenge": "mind"|"motor", "core": "<tag>", "ideas": ["<key>", …] }`.
   Order numbering: 1xx for two players, 2xx for three, 3xx for four; take the next free number.
3. Regenerate and commit:

**Format 4 (kit of 2026-12-05) adds Solo, which is never a design goal.** `node kit.mjs solo <id>`
tests, on a finished level, whether one player switching between the characters could finish a
group; `--write` records the groups that pass in level.json's `"solo"` so the game's Solo mode can
offer them. It is optional: a level with no `"solo"` is co-op only, which is the default and never
a flaw. Never change a level to make it pass, and never write `"solo"` by hand — `check` fails a
listed group that does not pass. The solo test hands the turn on after 30 idle ticks; a script
that cannot wait that long (someone mid-air, or about to sink) passes it at once with
`c.flag('switch'); yield 0;` (kit of 2026-12-30). Solutions may now also be written as `companions` (each player's
steps, which double as computer partners; "Computer partners" in `docs/SOLUTIONS.md`). Plain
`scripts` remain valid, but write new solutions as `companions`: a level that comes with partners
has them in the game's Solo mode, and the game's reviews count which levels do
(`references/review-checklist.md`).

**Do not reuse a campaign level's name.** The game's own levels sit in the same list as these, so
a second "Thin Ice" is two levels a player cannot tell apart. `catalog/LEVELS.md` lists every
campaign name, and `node tools/audit.mjs --fast` fails a clash — five slipped through before it did.

**Every player needs a gem.** Three stars are finish, finish within par, and take every gem, so a
player with no gem of their own can never earn the third however well they play. `kit.mjs check`
does not catch this — it only insists that the solution takes the gems that exist — but
`node tools/audit.mjs --fast` does, and three levels reached `main` without one before it did.

**Place gems with `node tools/gem-spots.mjs <id>`, not by eye.** It replays your recorded solution
and, at regular moments, sends each player on short excursions — out left or right, with or
without a jump, and back — while the others stand still, keeping only those after which the rest
of the solution still wins. For each player it lists tiles at least two off the solution's path
that such a detour reaches, each proven by placing the gem there and taking it, with the moment and
the move. Put the gem on one, then teach that player's script the detour and run `check`. A gem on
the path itself is no reward; a gem nothing can reach is a broken third star.

Before publishing, read the solve time `check` prints. **Under 20 seconds, go back to step 4** —
the level is too small, and the fix is another phase of the puzzle, not a longer walk. Thirty
seconds or more is the mark to aim at, not a floor: a level between 20 and 30 seconds whose every
phase is puzzle is finished, and stretching it with a phase that changes nothing is the padding the
review checklist rejects (item 8). But design **for** 30: plan the level with a phase
more than the core idea strictly needs, and if it still ends under 30, say in NOTES.md which further
phase you tried and why it was not real puzzle. A level under 30 with no such line goes back.

```bash
node kit.mjs check <id>
node tools/build.mjs
node tools/catalog.mjs
git add -A && git commit && git push -u origin main
```

`tools/build.mjs` rebuilds `index.html`, the packed bundle and the thumbnail; `tools/catalog.mjs`
rebuilds `catalog/LEVELS.md`, `catalog/MAPS.md` and `catalog/levels.json`. Both must be run, or the
level is invisible to the page and to the next novelty check.

The page runs the levels of each player count oldest first, from the same history, so a new level
lands at the end of its section whatever `order` says.

Each card on the page carries **Added** and, when they differ, **updated** — the day the level's
`level.json`, `solution.mjs`, `meta.json` or `NOTES.md` first appeared in the git history and the
day one of them last changed. `tools/build.mjs` reads both from `git log`, and dates a level that is
new or edited in the working tree today, so the dates are right exactly when the page is rebuilt in
the same breath as the change. Two things keep that true: run `tools/build.mjs` in the commit that
changes a level, never one commit later, and never hand-edit `index.html` — it is generated, and the
next build silently throws the edit away.

Tell the user the level's name, its core in one line, its play link
(`levels/<id>/play-link.txt`), and what the novelty check said.

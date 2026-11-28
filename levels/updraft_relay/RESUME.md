# Updraft Relay — resume notes

**Design (two sentences).** Three updraft shafts climb a three-storey tower. Each shaft's foot is
either a pool of one element's liquid (only that element can stand there, carrying a partner on its
head) or open floor, and its wind strength decides who may ride: a thermal lifts Air with anyone, a
gale lifts Fire with anyone, and nothing lifts Earth from below. Earth, the one body no wind lifts,
has to go up first, carried by Fire through the lava gale and then by Air through the mist thermal,
because only Earth can hold the heavy plate at the top that switches on the express thermal
everybody else needs.

**Status: finished.**
- `node kit.mjs check updraft_relay`: No problems. Solved in 40.2 s (par 100 s), 4/4 gems, no
  deaths, all four co-op idle checks pass, and four shortcut scripts fail for the intended reasons.
- `node tools/novelty.mjs updraft_relay`: PASS (invented), key `moat-picks-the-carrier` (added to
  tools/ideas.mjs). `fan-passenger` is also new at 4p.
- NOTES.md written; `tools/build.mjs` and `tools/catalog.mjs` run in the same commit.

Built layout: lava gale H->M (Fire at the foot, hall plate), mist thermal M->T (Air at the foot,
loft plate), express thermal H->T (open foot, heavy top plate), one-way drop chutes M->H and T->H.
Map generator (not shipped): scratchpad `gen.mjs`. Abstract model: scratchpad `fans.py` and
`cand2.py`. Shortest plan 9 moves / 5 rides, all four necessary, 0 dead positions out of 56.

Abandoned first: a Lewis-Carroll pulley tower (Air = 1/2 on the rope). About 60% of its positions
were dead, and Fire/Water were always mere passengers.

Nothing left to do on this level.

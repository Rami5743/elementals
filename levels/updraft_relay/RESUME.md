# Updraft Relay — resume notes

**Design (two sentences).** Three updraft shafts climb a three-storey tower (hall H, mezzanine M,
top T), and each shaft's foot is either a pool of one element's liquid (only that element can stand
there, carrying a partner on its head) or open floor, while its wind strength decides who may ride
(a thermal lifts Air with anyone, a gale lifts Fire with anyone, nothing lifts Earth from below).
Earth, the one body no wind lifts alone, has to go up first — Fire carries it through the lava gale,
Air carries it through the mist thermal — because only Earth can hold the heavy plate at the top
that switches on the express thermal everybody else needs.

Layout (abstract, verified by BFS in the scratchpad: 11 moves, 5 rides, all four necessary, no dead
states out of 81):
- lava gale H->M (Fire at the foot), on while a light plate in H is held
- mist thermal M->T (Air at the foot), on while a light plate in M is held
- express thermal H->T (open foot), on while a HEAVY plate in T is held
- one-way drop chutes T->M and M->H (`=` over 1-wide shafts), so every mistake can be walked back

Intended: F+E up lava (W holds) / F drops / F+A up lava (W holds) / A+E up mist (F holds) /
A, F drop to H / A+F up express (E holds) / A drops / A+W up express (E holds).

Ideas: `fan-passenger` (new at 4p) + coined `moat-picks-the-carrier`. Order 358.

Abandoned first: a Lewis-Carroll pulley tower (Air = 1/2 on the rope). It had ~60% dead states
and Fire/Water were always mere passengers.

Status (milestone 4): `node kit.mjs check updraft_relay` reports No problems, solved in 40.2 s
(par 150 s). Shafts widened to two tiles (a rider landing off-centre was scraped into the lava in a
one-wide shaft). Still to do: shortcut scripts (Air gliding over the lava moat, Water jumping the
mist moat, Air+Earth up the express before the top plate is held), gems, par, NOTES.md, novelty
(add `moat-picks-the-carrier` to tools/ideas.mjs), build + catalog.

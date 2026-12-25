# Clockwork Ferry: design notes

**Introduces:** a ferry that sails on any two of its keys at once, and one of those keys only ever
travels with it. A plate on each bank pins its keeper ashore, a starter on the deck runs out halfway,
and Air's turbine clock over mid-chasm can only be wound by jumping from the moving deck. So every
crossing needs somebody left behind on a bank and Air aboard, and whoever stays behind on the home bank
can only be fetched by somebody keeping the far bank.

All four (fire, water, earth, air). Motor challenge on: one precision moment (Air's wind from the moving
deck, a 2.1 s window, retried on the drift home). Nothing else is timed.

## The map

- **The home bank** (x 1-9, floor row 12), where everyone starts. At its far left, **Earth's pit** (x 2):
  one cell over a tile of mud, with the **home key** in it (a heavy plate). Only Earth can stand there.
  The last six tiles of the bank (x 4-9) have a roof one tile high, so nobody can jump there.
- **The ferry** (x 10-13, a four-tile powered platform) runs along row 12 to the far dock (x 23-26) at
  1.5 px a tick (13 tiles, 4.6 s). It needs two keys on at once (`required: 2`): with two or more it sails
  out to the far dock and waits there; with fewer it drifts home. Over the whole route the roof is one
  tile above the deck: nobody jumps aboard, nobody stands on anybody.
- **The starter** (x 13, a timed button, 210 ticks) hangs over the front tile of the docked deck. It is
  pressed from the deck; the ferry leaves it behind as it sails, and it runs out about two thirds of the
  way across.
- **The notch** (x 14-20, rows 7-10) opens the roof over mid-chasm. **Air's turbine clock** (x 18, row 7,
  420 ticks) hangs at its top: only Air reaches it, and only by jumping from the deck as the ferry
  carries her under the notch. It is the only key that travels with the ferry.
- **The chasm** (x 10-26, eight tiles deep) is dry. Anyone who falls lands on its floor and can walk
  home: a shaft of ledges under the home bank (x 5-6) climbs back up through a one-way tile in the bank's
  floor. The far side of the chasm is a sheer wall: the ferry is the only way across.
- **The far dock** (x 27-38, three tiles of headroom). A **firewall** (x 29) closes it off from the doors.
  Behind it the four **doors** (Earth 31, Air 32, Water 33, Fire 34), and beyond them, in a dead end,
  **Fire's pit** (x 36): one cell over a tile of lava, with the **far key** in it (a light plate). Only
  Fire can stand there.

The sign on the home bank says: "The ferry sails while two keys are on."

## The intended solution

1. **Earth** drops into his pit onto the home key (one key).
2. **Water**, **Fire** and **Air** board (Water at the front, Air at the back). Water presses the
   starter (two keys): the ferry sails.
3. As the deck carries her under the notch, **Air** jumps and touches the turbine. When the starter runs
   out two thirds of the way over, the home key and the clock are still two keys, and the ferry reaches the
   far dock.
4. **Water** steps off and puts out the flames. **Fire** hops over her and drops into his pit onto the
   far key. **Air stays aboard.** Water goes to her door.
5. **Earth** climbs out of his pit. That is the counter-intuitive release: while he and Fire both hold a
   key the ferry stays moored at the far dock, so to call it home he has to let go of his own plate.
   When Air's clock runs out, only the far key is on and the ferry drifts home with Air on it.
6. **Earth** boards; **Air**, now at the front, presses the starter. The starter and the far key are two
   keys and the ferry sails; Air winds the clock under the notch again (the far key and the clock carry
   it the rest of the way); her gem hangs in the notch on the way to the turbine.
7. **Air** and **Earth** step off and go to their doors; **Fire** climbs out of his pit and goes to his.

The recorded solution runs 25.1 s (par 55 s), with every gem.

## Why each player is needed

- **Earth** is the only one who can keep the home bank: the home key is a heavy plate in a pocket of mud.
  Nobody else can stand there, and there is no stone in the level to stand in for him. The first crossing
  cannot sail without a keeper ashore, so Earth is the one left behind.
- **Fire** is the only one who can keep the far bank: the far key is in a pocket of lava. Without a far
  keeper nothing can bring Earth across, so Fire has to be on the first load.
- **Air** is the only one who can wind the clock, and every crossing needs it: the starter runs out
  before the far dock, and a bank keeper is only ever one key. So she rides the first crossing, has to get
  home again (by staying aboard), and rides the second.
- **Water** is the only one who can put out the flames between the far dock and Fire's pit. This is the
  level's one element barrier, and it fixes the order: Water has to be on the first load too, or Fire
  cannot reach his key.

## The insight

The ferry counts keys, and a key on a bank is a person who cannot come. The sign tells you two keys; the
map shows four. The one that moves is the only one that never strands anybody. So the plan is: who stays
behind first, who keeps the far side for them, and the pilot never gets off.

## Against the bar

- **Dependent steps:** Earth on his key → load and start → wind the clock → douse → Fire on the far key
  → Air stays aboard → Earth lets go → the ferry drifts home with Air → Earth aboard and start → wind again
  → unload. Each depends on the one before; the release (Earth off his plate) cannot come before Fire is
  on his.
- **States of the map:** ferry home with everyone ashore; ferry moored at the far dock on the home key
  and the clock; flames gone and Fire on the far key; ferry home again with Air and Earth; ferry at the
  far dock on the far key and the clock.
- **Two mechanisms whose interaction is the puzzle:** the ferry's key count and the bank keepers' pits.
  Which crossing can sail is decided by who is standing in which pit, and who can stand in which pit is
  decided by element; the clock is the one key no pit decides.
- **Interlock:** keeping the home key strands Earth on the home bank for the first crossing; taking his
  weight off the plate is what sends the ferry home for him. Fire in his pit is stranded in turn until
  everyone else is through.
- **Counter-intuitive step:** to call the ferry home Earth must step off his own plate (two keys keep it
  moored at the far dock); and Air, who has just crossed, must not get off.
- **One resource, several claims:** one ferry, wanted on both banks; one clock-winder, wanted on every
  crossing.
- **Two plausible wrong plans:** (1) everyone boards: with nobody ashore the starter is the only key and
  the ferry never moves. (2) Air gets off at the far dock with the others: Earth's crossing has the
  starter and the far key, the starter runs out two thirds of the way, and the ferry drifts back with him.
  (3) Earth stays on his plate waiting for the ferry to come home: with his key and Fire's both on, it stays moored at the far dock.
- **Order not readable off the map:** the map shows two pits and a turbine; that Earth must go last and
  Fire first, and that Air must come back, is worked out from the count.

## Motor: the timed windows

- **Air's wind (the one precision moment).** She has to touch the turbine from the moving deck while the
  starter is still running. Measured by sweeping the deck position where she jumps (scratchpad
  `window.mjs`, the recorded solution with only her jump moved): any jump with her centre between x 14.6
  and x 20.3 winds it, 5.8 tiles of deck travel = **124 ticks (2.1 s)**, measured from the worst place
  she can stand (the back of the deck; from the front the starter is not what limits her, and the window
  is wider). A miss costs nothing: the starter runs out, the ferry drifts home on the one bank key, and
  on the way back it carries her under the notch again, where she can wind it and the ferry turns round
  (recovery case 1).
- **Unloading** is not a precision moment: once the ferry is at the far dock, it waits there for at
  least 230 ticks (3.8 s) on the clock (more if the bank keys hold it), and anybody still aboard when it
  leaves just rides home and comes back.
- **No synchronised moves.** Nobody has to press or jump together with anyone. Earth's release has no
  time limit: the ferry waits at the far dock for as long as both keys are held.

## Likely failures and how players recover

`node levels/clockwork_ferry/recovery.mjs` plays four mistakes in the default mode (no checkpoints) and
each one still wins with nobody dead:

1. **Air misses the turbine on the way out.** The ferry drifts home; she winds it from the deck on the way
   back and it sails on.
2. **All four board.** Nothing moves; Earth gets off and takes his plate, and they start again.
3. **Air gets off at the far dock.** The ferry goes home without her; she drops into the chasm, walks home
   along its floor and climbs the ledges, then rides with Earth.
4. **Earth walks off the home dock into the chasm.** The floor breaks his fall; he climbs back and takes
   his plate.

Nothing in the level can be lost: there are no objects, no ice, the flames only ever need putting out
once, and from anywhere the chasm floor leads home. The ferry never meets anything in its path (the
chasm is too deep for anyone to jump into its row). The only lethal tiles are the two keepers' pits,
each at a dead end that nobody else's route passes.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails, for the reason given.

- **All four sail and nobody keeps the home key.** The starter alone is one key: the ferry never leaves
  the dock.
- **Earth keeps the home key but nobody winds the clock.** The starter runs out two thirds of the way and
  the ferry drifts home.
- **Air stays at the far dock, and Fire's key and the starter bring Earth.** Same: the starter runs out
  and Earth drifts home.
- **Air glides off the home bank into the starter to keep it running instead of riding.** Measured: Air
  walking off the lip with jump held glides along the route row for about 2.7 tiles before she drops below
  it (her leading edge reaches x 12.72). The starter hangs over the deck's front tile at x 13, and the
  last six tiles of the bank have a one-tile roof, so no hop gives her a higher start. A probe of 135
  walk-off and jump timings by Air, Fire and Water pressed it 0 times (before the move, at x 12, Air
  pressed it 42 times).
- **Air glides across the chasm.** Under the route's one-tile roof she cannot gain height, and from
  either bank she lands on the chasm floor (probe: every start and jump timing).
- **Somebody else in a keeper's pit.** Each key sits in a one-cell pit over another element's liquid;
  the plate senses only the bottom 8 px of the cell, just above the liquid, so anyone else touching it
  is already in the liquid.
- **Gates held open:** there are no doors in the level; `check` lists no `?` notes.
- `check` would warn about a barrier jumpable from the floor; it reports none.

## Kinship with the campaign

Nearest is **Ferryman** (`l33`): a one-seat gondola that crosses while enough switches are on and comes
back when they aren't, with crates and boulders parked on switches. The backbone (the ferry goes out on
enough keys and comes home on too few) is the same, and is the campaign's own mechanic. What a player does
here is different. In Ferryman, keys are switches that bodies or objects stand on, and the work is getting
the right number of things onto them. Here no object can be a key: each bank key needs one particular
element in its own liquid. The key that matters most rides on the ferry: a clock only Air can wind, only
from the moving deck, which makes the pilot a key and the crossing a motor beat. So the puzzle is not
counting switches but who is left ashore: the home keeper can only be fetched by a far keeper, and the
pilot has to come back. **Paternoster** (`l64`) has two lifts and two buttons on the wrong sides; there,
nobody is pinned by being a key.

## Novelty

`node tools/novelty.mjs clockwork_ferry`: **PASS (invented)**, on two keys coined here,
`ferry-sails-on-any-two-keys` and `home-keeper-fetched-by-the-far-keeper` (plus
`machine-strands-operator`). No warnings with the final core tag.

## Length

25.1 s, under 30. Two further phases were tried and dropped:

- **A two-seat deck**, so that Water, Fire and Earth cross on three separate loads with Air shuttling
  (about 38 s). Dropped because the seat limit is not real (three bodies squeeze onto two tiles by
  overhanging the ends), and the extra load was ten seconds of riding with nothing new to work out.
- **A stone Earth carries across** to hold a gate in front of the doors for himself. On the deck it can be
  pushed off into the chasm, a loss nothing recovers short of a whole retrieval machine. Left on the far
  bank instead, it was an errand (Earth walks a stone onto a plate) with nothing to do with the ferry.

## Review checklist (references/review-checklist.md)

1. A campaign idea? The backbone is Ferryman's; the action (keepers pinned by element, a key that rides
   with the ferry and is wound from it, fetching the home keeper from the far bank) is not. See Kinship.
2. One barrier per element? One element barrier (the flames). `tools/audit.mjs` also counts the turbine,
   but here the turbine bars nobody's way: it is the clock key, and the level's motor beat.
3. Order forced? Yes: Earth must stay first (only he keys the home bank), Water and Fire must be on the
   first load (the flames, the far key), and Air must ride both. Objects stood in for? There are no
   objects. Riding alongside? Not a constraint here: the deck takes everyone, and four aboard is the first
   wrong plan.
4. A rule nobody can see? The sign states the count, and the ferry's "needs 2" badge shows it; the
   clock is a visible turbine.
5. A quirk plus a walk? No.
6. Interchangeable roles? None: mud, lava, turbine, flames.
7. Bookkeeping? One rule (two keys), four keys you can see.
8. Padding? About 14 s of the 25 is riding, but the rides carry the wind and the return is the twist
   (Air must stay aboard). No phase was added for length (see Length).
9. A demanding ending with no retry? The only motor beat is retried on the drift home.
10. A gem each: yes. Fire over the doors, Water over the dock, Earth over the dock, Air high in the notch
    beside the turbine (taken in the same jump that winds it on the second crossing).
11. A campaign name? No.
12. Gates held with a head? No doors.
13. A rider where only the carrier should go? Nobody carries anybody: the route and the bank edge are one
    tile high.
14. Plates pressed from below? Both plates sit in pits over liquid, not on one-way tiles.
15. Too long or abstract? 25 s, one idea.
16. Nothing but the solution? Everyone boarding is the first thing a group tries; Air getting off with the
    others is the second.

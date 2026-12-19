# Wading Home

**Introduces:** every home stands on a shelf over its owner's own liquid, so whoever stands in
that liquid can lift anyone into it except themself; and on the frozen pool, where anyone can be
the ladder, only Air can jump back out, so the last one up is always lifted by Air, who has to come
back down out of her own home to do it.

All four, motor challenge off: nothing is timed that a person could miss (the ice lasts 30 s after
the pad is left and the pad can be pressed again), every jump is a hop onto a head, a hop straight
up through a shelf, a two-tile step or a one-tile hop over a strip of sludge in an open doorway.
Idea key coined here: `last-ladder-must-be-the-flier` (novelty: PASS, invented).

## The map

Downstairs, from the west: the lava pit (one tile, under a two-tile-high alcove) with Fire's home
on the shelf above it; the start hall; the pool with Water's home above it; the middle hall; the mud
pit with Earth's home above it. Each shelf is a one-way tile three tiles above its liquid, so it is
reached only from the head of somebody standing *in* the liquid, and only its owner can stand there.
The rock ceiling over every bank keeps a stack on dry ground from getting under a shelf.

Upstairs the three homes are one row of rooms:

- **Fire's home (A)**, over the lava: Fire's door and a **heavy plate** that *latches* the door
  between Water's home and Earth's (B-C).
- **Water's home (B)**, over the pool: Water's door. Its door to Fire's home (A-B) stands over one
  tile of sludge and is open only while Air turns the **turbine** in Earth's home.
- **Earth's home (C)**, over the mud: the turbine, Water's **freeze pad** (it freezes her pool for
  30 s) and the doors of Earth and Air.

## The intended solution

1. **Earth into the wrong home.** Earth climbs onto Fire; Fire wades into the lava; Earth jumps up
   through the shelf into Fire's home and stands on the heavy plate: the door B-C latches open.
   Meanwhile Air climbs onto Water, Water wades into her pool and Air goes up into Water's home.
2. **Air to the turbine.** Air walks through the open B-C into Earth's home and stands at the
   turbine. The door A-B opens.
3. **Earth home, and straight back down.** Earth hops the sludge into Water's home, walks on into
   his own, and drops through his own shelf into his mud. He is the only ladder into his home, and
   he will be needed below.
4. **Fire home.** Water comes back to the start hall, Fire climbs on, Water wades in, Fire goes up
   into Water's home and through A-B (Air is still turning) into his own home.
5. **Water to the pad.** Water walks over to the mud. Earth comes out, Water climbs on, Earth wades
   into the mud, Water goes up into Earth's home and stands on the freeze pad. The pool freezes.
   She walks back through B-C to her own door.
6. **The last ladder.** Earth is the last one below, and no owner is left in any liquid for him.
   Air leaves the turbine (Fire is already through A-B), walks back into Water's home and drops
   through the pool shelf onto the ice. Earth climbs onto her in the middle hall, she walks out onto
   the ice under the shelf, and Earth jumps up into Water's home and walks home through B-C.
7. **Air jumps out.** Air jumps straight up out of the ice (3.75 tiles; the shelf is 3) and walks
   home.

Recorded solution: 34.8 s, all four gems. Par 70 s (twice the solution, rounded up to 5 s).

## Each player's role, and why each player is needed

- **Fire** is the only one who can stand in the lava, so he is the only ladder into his own home,
  and that is where the heavy plate is: without Fire, B-C never opens and Earth never gets home.
- **Water** is the only ladder into her home, the only one who can work the freeze pad, and the pad
  is upstairs: she can never be the last one down, because the pool has to be ice before the last
  climb and only she can make it so from up there.
- **Earth** is the only heavy body, so only he can latch B-C, and he has to be lifted into *Fire's*
  home to do it. He is also the only ladder into his own home, where the pad and the turbine are.
- **Air** turns the turbine, the only thing that opens A-B, so Fire can only get home while she is
  at it. And she is the only one who can stand on the ice as the last ladder and then get out: Fire,
  Water and Earth jump 2.7, 2.7 and 2.4 tiles, Air 3.75, and the shelf is 3 tiles above the ice.

`check` confirms the level cannot be finished while any one of the four idles in their door.

## The insight

You can lift every partner into your own home and never yourself. So everybody gets home through
somebody else's, and with three liquids and four players there is always someone left below with
nobody in a liquid to stand under them. The frozen pool is the only place a non-owner can be the
ladder, and the ladder stays behind: so the one who stands there has to be Air, the one who can jump
out, and she has to give up her post and her home to come down for them.

In one sentence: *the last one up is lifted by the only one who can climb back out of the ice.*

## Likely failures and how players recover

`recovery.mjs` plays three of them to a win with nobody dead.

- **Earth goes up into Water's home first** (it is next to his own). B-C is shut and A-B needs
  Air, so he can go nowhere. He drops back through the shelf onto Water's head, she carries him out,
  and they start again. Costs about six seconds.
- **Air goes up into Fire's home first.** A-B opens only for her own turbine, which is in Earth's
  home, so she is shut in. She drops back onto Fire's head.
- **Fire (or Water) stays on the ice as the ladder for Earth** and is stranded there: nobody but
  Air jumps three tiles. Air leaves the turbine, comes down onto the ice, lifts the stranded one up
  into Water's home, jumps out after them and goes back to the turbine so that Fire can walk home.
  This is also the other order that works: Fire can be the last one up, as long as Air goes back to
  the turbine after jumping out.
- **The ice thaws before the last climb.** Water walks from her home through B-C to the pad and
  freezes it again; B-C is latched, so the way is always open.
- **Stepping off a shelf into the wrong liquid, or walking into the sludge in the A-B doorway**, is
  death and a restart. Nothing ever needs a jump down: whoever is up waits for the owner to come back
  underneath, and the sludge is one tile, an easy hop through an open doorway three tiles high.

No reachable state is unwinnable: every owner can drop from their own home into their own liquid,
every partner in the wrong home can drop back onto the head of the owner below it, B-C latches, the
turbine can be taken up again and the pad pressed again.

## Shortcuts that were closed

- **The last climber uses someone other than Air on the ice.** Scripted (`Fire, not Air, is the
  ladder on the ice for Earth`): Earth gets up, Fire jumps eight times from the ice and is stranded.
  Fails: 86 px against a 96 px shelf.
- **A stack on the bank beside a pit.** The ceiling over every bank is rock, and the shelf is a
  single tile over a single-tile pit: a rider on a head beside it has 4 px to the rock and cannot
  move under the shelf before hitting it. Scripted (`Water lifts Fire into his own home from the
  bank beside the lava`): ten jumps, fails.
- **Holding A-B open with a head.** One tile of sludge under the door: nobody can stand under it,
  so it shuts the moment Air leaves the turbine. B-C latches, so there is nothing to hold.
  `check` reports no doors that can be held.
- **Freezing the pool from below.** The pad is upstairs in Earth's home, over solid rock; Water can
  only reach it from Earth's mud ladder or through B-C.
- **Air into a home on her own.** She jumps 3.75 tiles, but never from inside a liquid: from a bank
  she hits the rock ceiling at once (two tiles), and only the ice puts her under a shelf.
- **Earth into his own home without the latch.** Only the mud is under his shelf, and he is the only
  one who can stand in it; B-C is shut until he has been in Fire's home.

## Length

34.8 s, so no further phase was needed past the 30 s mark. The phase beyond the bare core idea,
planned from the start, is Earth's trip into Fire's home for the latch: without it, the level was
14.8 s and Earth's mud was never used (the first draft, where a heavy plate in Earth's home opened
A-B and the pad was downstairs).

## Kinship with the campaign

Nearest is **Lend a Hand** (a human ladder up a cliff, then an elevator for whoever stayed below),
with **Elementarium** close behind (friends carried into wings sealed by liquids). Here the ladder
is not anybody's choice: it is whoever owns the liquid under the shelf, so the owner of each home is
exactly the one person who can never be lifted into it. And there is no machine for the one who
stayed below: the rescue is a player, Air, who has to leave her post and her home to stand on the ice
and is the only one who can climb back out afterwards. In Interlock every way home is in someone
else's hands through switches; here it is in their feet.

Closest at other player counts: **Ford** (2p, Water + Earth), which introduced the liquid-decides-
the-ladder rule and froze the pool so Earth could lift Water. Here the shelves are the homes, four
players share three liquids, and the frozen pool's ladder must be the one player who can jump back
out of it.

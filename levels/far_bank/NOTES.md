# Far Bank: design notes

**Introduces:** a pit that only Air leaves on the far side, and only off a partner's head. No pit
here has a step on its far wall, and four tiles is more than anyone jumps (Air 3.75, Fire or
Water off a head 3.6). Air off a partner's head reaches 4.7. So the one crossing nobody can bridge
is made by going *down* into the pit two at a time: the ladder stays behind, and Air arrives on the
far bank alone.

Fire + Water + Earth + Air. Motor challenge off: no jump wider than two tiles, nothing timed, and
every lid and lever waits for the players.

## The map

- **The street**: one hall along row 11, three tiles of headroom on the banks and two over the
  pits. Four **pits** cross it, each four wide and four deep, with nothing to climb on either wall.
  The two-tile roof over every pit keeps a running jump short: Air was measured clearing three
  tiles under it and never four, from any run-up or from the shaft step.
- **The way out of a pit** is always on the near side: a one-tile crawl from the pit floor into a
  short shaft under the near bank, a step, and a grating (`=`) up into the street. It works with
  the lid shut or open, so nobody is ever sealed in.
- **The lids** `lid1` to `lid4`: four-tile wide doors flush with the street, wired **inverted**.
  A lid is a bridge (and a roof over its pit) exactly while its plate is held or a lever holds it.
  - Pit 1: an ordinary plate (any light player).
  - Pit 2: a **heavy** plate (Earth), and **lever 1** on the pit floor, which shuts **lid 1**.
  - Pit 3: an ordinary plate (any light player).
  - Pit 4: a **heavy** plate (Earth), which nobody uses.
- **Lever 2** on the far bank shuts lids 2, 3 and 4. The four doors are just beyond it.
- Signs: "A lid stays shut while its plate is held." at the start, "Lid 1" over lever 1,
  "Lids 2-4" over lever 2.

## The intended solution

1. **Fire drops into pit 1** and stands on its plate: lid 1 shuts. Earth and Water walk over it.
2. **Earth drops into pit 2.** Fire steps off his plate (lid 1 opens) and crawls out onto the start
   bank behind everyone: the first bridge has stranded its builder.
3. **Earth throws lever 1** from the floor of pit 2: lid 1 shuts again, held from the far side by the
   one standing in the next pit. Then Earth stands on the heavy plate: lid 2 shuts.
4. Fire walks over lids 1 and 2 and **drops into pit 3** onto its plate: lid 3 shuts. Water
   walks over it to the last bank. Pit 4 is heavy and Earth is stuck back in pit 2, so nobody can
   bridge it.
5. **Water drops into pit 4** and stands against its far wall. Air walks over all three lids from
   the start, drops into pit 4 too, **climbs onto Water's head and jumps out onto the far bank**.
6. Everyone climbs out of their pit on the near side: Earth onto bank 1 (between pits 1 and 2),
   Fire onto bank 2, Water onto bank 3. The lid over each pit opens
   as its pier steps off, and lid 1 stays shut on the lever.
7. **Air throws lever 2**: lids 2, 3 and 4 shut. Earth, Fire and Water walk to the far bank, and
   everyone goes home.

About 30 seconds when scripted, and longer for people talking it through. Par is 60 s (twice the
solution, rounded up).

## Why each player is needed

- **Earth** is the only weight for the heavy plate in pit 2, and it has to be held while Fire, Water
  and Air all cross. So Earth is still behind pit 2 when pit 4 wants a heavy pier, and the bridge
  over pit 4 that the map seems to offer can never be built.
- **Fire and Water** are the two light players who are not Air, and beyond pit 2 the level needs
  two of them at once: a pier for pit 3 and a ladder in pit 4 (Air can't be the ladder: off her
  head nobody reaches the far bank, and she is the one who has to get out). One of them has already
  been used up as the pier of pit 1, so that pier has to be fetched back. That is what Earth's lever
  in pit 2 is for: the first pier is needed again two pits later. The script has Fire hold pits 1
  and 3 and Water be the ladder. The two can swap, the one pair of roles in the level that can.
- **Air** is the only one who gets out of a pit on the far side. Off Water's head she reaches 4.7
  tiles. Water off Air's head (Air is shorter) or alone does not, and neither does Fire.
- `check` confirms the level can't be finished while any one of the four waits at the door.

## The insight

Every bridge strands its builder under it, so the party runs out of builders. By the last pit the
only heavy player is two pits back, holding the bridge everyone else came over. The way across that
pit is to stop trying to bridge it: Air goes *down* with a partner and climbs out off their head,
and the lever over there brings everyone else. A smaller twist comes earlier: the first pier
has to be fetched back by the second, using a lever inside the second pit, because he is needed
again for the third.

## Likely failures and how players recover

- **"Earth is heavy, Earth goes first."** Pit 1 takes anyone, so Earth can hold it, but then the heavy
  pit 2 has no pier at all. Recovery: Earth crawls out (the near side is always open) and a light
  player takes pit 1.
- **Waiting for Earth to bridge the last pit.** Its heavy plate is the obvious way, and Earth can never
  get there: he can't hold lid 2 and walk over it. The cost is the time spent working that out.
- **Air drops into pit 4 alone**, or takes a running jump at it. Four tiles is more than her jump, so
  she crawls back out onto the last bank and waits for a ladder.
- **The wrong ladder.** Water on Air's head can't get out. They swap.
- **Fire never fetched.** If Earth stands on his plate without throwing lever 1 first, Fire is left on
  the start bank, and pit 3 has no pier. Earth steps off, throws the lever, steps back on.
- **A pier steps off while someone is on the lid.** They fall into the pit and crawl out on the near
  side. Nothing is ever used up, every lever can be thrown back, and every pit can be left, so no state
  is unwinnable.

## Recovery, proved

`recovery.mjs` (run `node levels/far_bank/recovery.mjs`) plays four of these mistakes and then
recovers in place, and every case wins with nobody dying: Earth holding pit 1 first (Water drops back
into pit 1 from the far side and crawls home, and they restart with a light pier); Earth sitting on
his plate before throwing the lever; Air jumping into the last pit with no ladder; and Fire stepping
off while Water is on his lid (she falls in, often onto his head, and crawls out).

## Shortcuts that were closed

Each scripted one is in `shortcuts` in `solution.mjs`, and `check` confirms it fails:

- **Air leaves pit 4 without a ladder**: a running jump from the last bank, then jumps from every spot
  on the pit floor. She ends on the floor (*Air gets out of the last pit without a ladder*).
- **Air as the ladder**: Water on Air's head in pit 4 jumps and stays in the pit (*Water gets out of
  the last pit on Air's head*). Fire is the same height as Water, so the same holds for him.
- **A light player on a heavy plate**: Water stands on pit 2's plate and Earth walks off the lid's
  edge into the pit (*A light player holds the heavy plate in pit 2 for Earth*).
- **Jumping a pit**: measured with a probe for Air and Fire, from every tile of every bank and from the
  shaft steps, with every take-off moment: no one reaches the far bank. The two-tile roof over each pit
  is what stops it. An earlier draft had a step on the pit's near wall, and Air jumped from it.
- **Head-stacks on the street**: three tiles of headroom leave no room to jump from a head, and two
  over the pits none at all.
- **Holding a lid with a body**: a wide door shuts sideways, so nobody can stand in its way, and
  `check` lists no gate that can be held open.
- **A tower in pit 4**: three players stacked would get the top one out without Air, but only Fire,
  Water and Air could be in that pit, and one of the two is holding pit 3.
- **No deaths**: there is no liquid anywhere in the level (an earlier draft had a lava seat in pit 3,
  which would have killed anyone else who stepped on it; it was taken out), so no mistake can force a
  restart.

## Kinship with the campaign

The nearest campaign level is **Lend a Hand** (`t03_lend_a_hand`): a human ladder up a cliff. There the
ladder is the way *up*, and it is everyone's way. Here it is only Air's, and it is a way *across*.
You have to go down into the pit to use it, and the ladder can't follow, so it is a valve that lets
exactly one player through. The lids come from this repository's three-player **Manhole**. Here they
run out of builders, and the answer is to give up on the bridge.

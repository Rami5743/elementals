# Midstream — design (written before any JSON)

Fire + Water, 2 players, motor **off**.

## The core, in one sentence

Both bridges to the island hang from one rope, so a bridge holds you only while somebody stands on
the other one at the bottom of its pit, and the last one home has to be that somebody and then walk
out of the pit bottom through his own liquid.

core tag: `last-counterweight-walks-home-through-the-pit`
ideas: `counterweight-walks-out-of-its-own-pit` (coined), `bridges-hang-from-one-rope` (unused at
2 players), `twist-undo` (Fire leaves home to be the weight).

## Map (left to right)

    L bank (spawn) | pit 1, bridge P1 | island I (both exits) | pit 2, bridge P2 | R bank

- P1 and P2 are the two platforms of ONE pulley, 9 tiles wide each, range 9. One is flush with the
  banks while the other is at its low stop, 9 tiles down. Weights 0/0: equal loads stay put.
- Under each low stop the shaft goes on 2.5 tiles to a rock **pit floor**, too far to jump back up.
- **Pit 1 floor**: a ladder of one-way ledges up to L; the **water tunnel** (one tile high, floored
  with water) under the island to pit 2 floor.
- **Pit 2 floor**: a ladder up to R; the other end of the water tunnel.
- **P2's low stop** opens on its island side into a one-tile **lava tunnel** that climbs into the
  island: Fire can walk straight off the lowered P2 home. Nobody else can.
- Start: P2 up (bridge between island and R), P1 down (the pit in front of the spawn is open).

## Each player's job

- **Water** is the only one who can get round to R (down the pit-1 ladder, through the water
  tunnel, up the pit-2 ladder), so she is the only one who can step onto P2 from above and sink
  it, which raises P1 for Fire. Later she is the only one who can get back from the bottom of pit
  2 to L to cross P1 herself.
- **Fire** is the only one who can leave the lowered P2 without a ladder, through the lava into the
  island. So he is the only possible last counterweight: whoever holds P2 down while Water crosses
  P1 must afterwards get home from the bottom of pit 2, and only Fire can.

## The forced order (abstract solver: 13 moves, 71 states, no dead state)

1. Water down the pit-1 ladder, through the water tunnel, up the pit-2 ladder to R.
2. Water steps onto P2: it sinks with her, P1 rises flush with L and I.
3. Fire walks P1 to the island (1 against 1: balanced). He is home.
4. **Fire drops off the island onto the lowered P2**, beside Water. (The twist.)
5. Water drops off P2 to the pit-2 floor, wades the tunnel to pit 1, climbs to L.
6. Water walks P1 (Fire on P2 balances her) to the island.
7. Fire walks off P2 through the lava into the island. Both home.

Not readable off the map: the exits are on the island the players can see from the start, the bridge
to it (P1) is down, and the way to raise it starts by going *down* the other way.

## The twist

Fire reaches home at step 3 and has to give it up: he drops back into pit 2 to be the weight that
holds P1 up for Water. The bridge he crossed is not his to keep.

## Plausible wrong plans

1. **"Fire is home, Water just follows."** Water steps off P2 and comes round to L. With nobody on
   P2, P1 sinks under her the moment she steps on it. (Cost: she rides down, climbs out again.)
2. **"Water holds P2 down and Fire fetches her."** Fire cannot get to her: the only way off the
   pit-2 floor is the ladder to R and the water tunnel. If Water stays on P2 and Fire stays home,
   nobody can ever lift P1 for her.
3. **"Ride P1 down to cross."** Dropping onto P1 at the start only lands you in pit 1. (Cost: climb
   the ladder.)

## Shortcuts to prove blocked

- Sprinting over a sinking bridge and jumping off its far end (pits 9 wide; rope fast enough).
- Water hopping P1 alone when P2 is empty (same).
- A boost out of a pit (9 tiles to the bank from the low stop: boosts reach about 7).
- Riding a head through a tunnel (both are one tile high).

# Midstream

**Introduces:** the last one home holds the bridge for the other, and walks home from the bottom of
the pit. Both bridges to the island are the two platforms of one rope, so a bridge holds a walker
only while somebody stands on the other one, down at the bottom of its pit. The only road from a
pit bottom to the island is Fire's lava, and the only road between the two pit bottoms is Water's
flooded tunnel. Those two roads fix who has to do what.

Fire + Water, motor challenge **off**: nothing is timed and nothing needs a precise jump. Every
jump is a full-height hop up a ladder of three-tile-wide one-way ledges, and the rope waits for
whoever is late. The solution runs 32.8 s; par is 70 s.

## The map

- **The near bank** (x1–6, floor row 4): both players start here.
- **Pit 1** (x7–15) holds **P1**, the near bridge: one platform of the rope, nine tiles wide.
  It starts at its **low stop**, nine tiles down, so the way to the island is open air.
- **The island** (x16–23) holds both exits. It is home, and you can see it from the start.
- **Pit 2** (x24–32) holds **P2**, the far bridge: the rope's other platform. It starts up,
  flush between the island and the far bank.
- **The far bank** (x33–38).
- Below each low stop the shaft goes on another two and a half tiles to a rock **pit floor**,
  too high to jump back up from. A gap beside each low stop (x6, x33) lets a rider walk off the
  lowered bridge and drop to the floor.
- **Ladders** of one-way ledges climb from each pit floor to its own bank (pit 1 to the near bank,
  pit 2 to the far bank). They are the dry way back up, for anybody.
- **The water tunnel** (row 15, one tile high, floored with water) runs under the island from one
  pit floor to the other. Only Water can wade it.
- **The lava mouth**: at P2's low stop, its island-side wall opens into a one-tile tunnel floored
  with lava, which comes out in a stairwell of one-way ledges up through the island floor. Only
  Fire can walk off the lowered P2 this way, and it takes him straight home.
- The rope runs at 3.5 px a tick (see *Shortcuts*). Its platforms weigh nothing, so equal loads
  leave it where it is.
- **Gems**: Fire's hangs high over the middle of P1 (a jump while he crosses). Water's is at the
  end of the far bank, a hop beyond the ladder she climbs out of.

## The intended solution

1. **Water goes round.** Down the near ladder into pit 1, along the floor, through the water
   tunnel, along the floor of pit 2, up the far ladder to the far bank. (Water's gem: a hop at the
   end of the bank.)
2. **Water sinks the far bridge.** She steps onto P2: it sinks with her to its low stop, and P1
   rises flush with the near bank and the island.
3. **Fire crosses to the island** over P1 (Fire's gem: a jump over the middle). Fire weighs what
   Water weighs, so the rope does not move. He is home.
4. **Fire gives home up.** He drops off the island's far edge onto the lowered P2, beside Water.
   Now he is the weight that holds P1 up.
5. **Water goes round again.** She walks off P2 through the gap to the pit-2 floor (the rope stays
   put, because Fire is still on P2), wades the tunnel back to pit 1, and climbs the near ladder.
6. **Water crosses P1** to the island. Fire's weight on P2 balances hers.
7. **Fire walks home** off the lowered P2 through the lava, up the stairwell, into his door.

## Why each player is needed

- **Water** is the only one who can reach the far bank: the near bank's only way on is the
  ladder down into pit 1, and from there only the water tunnel leads on. So only she can stand
  on P2 from above and sink it to raise P1. Later she is the only one who can get from the
  bottom of pit 2 back to the near bank to cross P1 herself.
- **Fire** is the only one who can be the last counterweight. Whoever holds P2 down while the
  other crosses P1 has to get home afterwards from the bottom of pit 2. The ladder there leads
  only back to the far bank, and the water tunnel only back to pit 1, so the only way home from
  down there is the lava mouth. Water can neither hold P1 for Fire at the end nor get home from
  where she would be standing.
- Swap the elements in your head and the solution changes completely: the roles are fixed by
  whose liquid runs where, not by who stands where.

## The insight

Home is in the middle, and a bridge onto it holds only while somebody else is at the bottom of
the other pit. So whoever arrives second needs a partner standing at the bottom of a pit, while
the partner is already home. The partner has to come back down for them. That is only possible
because the bottom of pit 2 has a door that opens for Fire alone.

The order is not on the map. The exits are in plain sight, the bridge to them is down, and the
way to raise it starts by going *down* the other way, under the island. Fire's step 4 looks
wrong: he has just reached his door, and he jumps back into a pit.

### The core, against its neighbours

`novelty.mjs` flags the core tag as close to Trapeze's (`fire-walks-off-his-counterweight-pan-into-airs-glide`).
They only share the words. In Trapeze Fire is a rope's counterweight and steps off his pan into
Air's glide, a motor level about a passenger in the air. Here there is no glide. Both bridges
are the rope's pans, and the counterweight's only way out of the pit is his own liquid.

Nearest by ingredients is Two Baths (a rope over liquids, Fire + Water). There Water rides a pan
into the wrong bath as ballast and unloading a key lifts her out. Here no pan ever touches a
liquid: the liquids are roads that leave the pit bottoms, and the puzzle is who can get to which
pit bottom and out of it again.

## Likely failures and how players recover

An exhaustive search of the abstract map covers both players' places, the rope's two positions
and every move either can make. It finds 71 reachable states and **none from which the island
cannot be reached**. Every pit floor has a ladder up, Water can always wade between the floors,
and a lowered bridge always lets its rider off. `recovery.mjs` plays five mistakes and hands back
to the solution's own steps, and all five win with nobody dying (32.8 s to 41.3 s):

1. **"Fire is home, Water just follows."** Fire stays in his door and Water comes round to the
   near bank and walks onto P1. Nobody is on P2, so P1 sinks under her the moment she steps on.
   Recovery: she gets off to the floor, Fire walks onto P2 (it sinks as soon as P1 is empty),
   and she climbs back and crosses. Cost: one more trip up the ladder.
2. **Fire walks home through the lava too soon**, before Water has crossed, and P1 sinks under
   her. Recovery is the same: Fire climbs out of the stairwell and walks onto P2.
3. **Water steps off P2 before Fire has crossed.** P1 stays up (equal loads), Fire walks onto it,
   and it sinks under him. Both go round and Water sinks P2 again.
4. **Either player jumps into the open pit at the start** and lands on P1 at its low stop.
   They step off to the floor and climb the ladder.
5. **"Water holds P2 and Fire fetches her"** fails, but costs nothing. Fire can get down to
   her, onto P2 or through his lava, but there is nothing he can do for her down there. She
   needs P1 up, and only weight left on P2 holds it, so the plan turns into the intended one the
   moment Fire stays on P2 and she leaves.

No liquid is ever on a path its non-owner has to walk, and no fall lands in one. The only deaths
are walking deliberately into the other player's tunnel.

## Shortcuts that were closed

Both are scripted in `solution.mjs` (`shortcuts`), and `check` reports that each fails for the
reason it is about:

- **A lone sprint over a sinking bridge** ("Fire stays home and Water sprints over the near bridge
  alone"). A rope trapdoor cannot hold a runner: with the default rope speed (1.5), a probe of
  every pair of take-off ticks found that Water gets across a nine-wide P1 with nobody on P2. She
  jumps onto it from the bank and off its far end as it sinks. It works up to 2.25 px a tick and
  never from 2.5. The rope runs at 3.5, so the bridge drops out from under the first step, and
  the script (the timing that beat the slow rope) fails with "it sank under her".
- **A boost off Fire's head** from the lowered P2 to the island ("Water boosts off Fire's head
  ..."). The island is nine tiles above the low stop. A probe of every jump offset, both ways
  round and from three columns, gets feet no higher than row 6.7 (the island is row 4). The
  script fails with her best at row 6.9.

Also checked, not scripted:

- **No head ride through a tunnel.** Both tunnels are one tile high, so nobody carries a rider
  through the other's liquid.
- **Head-stacking on a pit floor** can put someone back on a lowered bridge (a solo jump cannot).
  That is a walk the abstract search already allows, and it opens nothing (still 13 moves, still
  no dead state).
- **No gates**, so nothing can be held open with a head (`check` lists no ? notes).

## Review checklist

1. *A campaign level's action?* No campaign 2-player level has a rope. See the kinship section.
2. *One barrier per element?* There are no element barriers. The liquids are roads that leave the
   pit bottoms, and nobody clears anything.
3. *Order not forced?* It is forced (abstract search, 13 moves). Nothing stands in for a player,
   and no window can be shared.
4. *A rule nobody can see?* The rope is in plain sight: one bridge rises as the other sinks, and
   the sign says so. Equal loads standing still is shown the first time Fire crosses.
5. *A physics quirk as the whole level?* No. The sprint quirk is closed, not used.
6. *Interchangeable roles?* No. Swapping the elements breaks the solution (see *Why each player is
   needed*).
7. *Bookkeeping?* No switches at all: two bridges, one rope, two roads.
8. *Padding?* Water's two trips round are about 10 s each, and they are the cost the puzzle
   charges: the second trip happens because Fire went home first. The ladders are as short as the
   boost margin allows.
9. *A demanding ending with no retry?* No motor anywhere. Every move can be made again.
10. *A player without a gem?* Each has one, off the path: a jump over P1 for Fire, a hop past the
    ladder for Water.
11. *A campaign name?* `tools/audit.mjs --fast` passes the level.
12. *A gate held with a head?* No gates.
13. *A rider where only the carrier should go?* Both tunnels are one tile high.
14. *A plate on a one-way ledge?* No plates.
15. *Too long or too abstract?* 33 s, two bridges you can watch.
16. *Nothing to do but the solution?* Three wrong plans (see failures 1, 2 and 5) feel right
    until tried.

## Kinship with the campaign

No 2-player campaign level has a rope. The nearest in spirit is **Slow Fall**: "while you sink,
your partner has a bridge". There the sinking is a draught's slow fall and the bridge is
temporary. Here the sinking is a rope's, the bridge stays as long as the weight stays, and the
puzzle is who can be the weight and still get home. **Hot & Cold** also sends each element
through its own liquid, but to a lever. Here the liquids are the only exits from the bottoms of
the pits, and they decide the order.

# Hearthrug

**Introduces:** a keeper who works an airlock for everyone else from a rug of his own lava, and whose only relief can fall onto the rug only after he has let it go, which shuts the gate he has to come home by.

Fire, Water, Earth. Motor challenge off: no jump wider than one tile, no landing narrower than three, and nothing opens on a clock except Water's ice, which holds for as long as she stands on her pad and five seconds after.

## The map

- **Lower hall** (rows 17–18). Earth and Fire start here. At its east end a one-tile-high pit is floored with lava; a plate over three of its tiles is **the rug**. Only Fire can stand on it (everyone else dies in lava), and so can the stone, floating.
- **Upper storey** (floor row 15), reached by two one-way steps at the west end of the hall. Going east: the stair head; the **pool** under a one-tile roof (nobody can jump it; Water wades it, everyone else needs ice); Water's **pad shelf** above the walkway; the **pool door**; the **airlock** (three tiles, with a plate at each end); the **gate**; the **hall** with the three exits, the **stone** on its own heavy plate (the **post**), and a **chute** at the dead end down onto the rug.
- **Wiring.** The rug opens the gate, and shuts the pool door (inverted): held, the way east is open and the way west shut; empty, the reverse. The two doors are never open together. The chute has two hatches. The upper one, flush under the hall floor, is open only while the rug is empty (inverted). The lower one opens only while **all three** of the two airlock plates and the post are held.
- Under each door is a ditch two tiles deep instead of a floor: nobody can stand in a doorway, and someone who drops in climbs straight out again.

## The intended solution

1. **Fire onto the rug.** The gate opens; the pool door and the chute's upper hatch shut. (He takes his gem on the lava one tile past the rug first. Standing there is off the plate, so it flips the doors back for a moment.)
2. **Water through the gate** from the hall into the airlock.
3. **Fire steps off.** The gate shuts behind Water and the pool door opens in front of her. She goes west, wades out for her gem over the pool, climbs onto the shelf and stands on the pad: the pool freezes.
4. **Earth comes up the stairs** (his gem is over the stair head), walks over the ice and through the pool door, which is still open because Fire is still off the rug, into the airlock.
5. **Fire steps back on.** The pool door shuts behind Earth and the gate opens in front of him. Earth goes into the hall.
6. **Fire leaves the rug for good.** The gate shuts. Nobody is left to open it for him, so he walks the long way round on trust: up the stairs, over Water's ice (she is still on her pad), through the open pool door, and onto the airlock's east plate.
7. **Water comes down** off her shelf and onto the airlock's west plate. Both of the people who still have to come through the gate are now waiting in front of it.
8. **Earth pushes the stone off its plate into the chute and steps onto the plate himself.** The rug is empty, so the upper hatch is open. All three plates are held, so the lower hatch opens. The stone falls onto the rug and floats there for good: the gate opens, and the pool door and the upper hatch shut for good.
9. Everyone goes home: Fire, then Water, through the gate; Earth is already beside his door.

Solved in 23.0 s; par is 50 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Fire** is the only body that can stand on the rug, the only thing that works either door. No one else can pass anybody through anything.
- **Water** is the only one who can reach the far side of the pool unaided and the only one who can freeze it. Earth needs the ice to reach the stone, and Fire needs it to come home. She is also the second key that the drop needs.
- **Earth** is the only one who can push the stone, and the only heavy body that can take its place on the post, which is the drop's third key.

`check` confirms that the level cannot be finished with any one of them waiting in their door from the start.

## The insight

Fire can let everybody through, one door at a time, but nobody can do it for him. The thing that can is the stone, and it can only fall onto the rug once he has stepped off. So he has to give the gate up first and walk round to a door that is shut, trusting that his relief arrives once everyone is in place. The airlock also fixes the order of the middle game, which can't be read off the map. Water has to go west before anyone can come east, since only she can make the ice. Each crossing takes Fire twice, on then off for Water and off then on for Earth.

One sentence: *Fire works both doors from the lava, and the stone that will take his place can only fall once he has let go.*

The difficulty bar, item by item:
- **Steps that depend on each other:** the nine above. No two of steps 1–5 can be swapped, and step 8 needs 6 and 7.
- **States of the map:** the doors flip with each of Fire's four moves. The ice comes and goes. After the drop the airlock is fixed for good with the gate open.
- **Two mechanisms whose interaction is the puzzle:** the rug's airlock (gate against pool door) and the chute's hatches. The hatch only opens the way the airlock doesn't let Fire pass.
- **Interlock:** each of Fire's moves strands somebody until his next move. Leaving for good shuts the gate on his own way home. The drop shuts the pool door for good behind whoever is still west of it, which is why the lower hatch counts the two people who have to come through.
- **Counter-intuitive step:** Fire must step **off** to let Water on. At the end he must abandon the only switch in the level and walk to a closed gate.
- **One resource, several claims:** Fire's weight is wanted on the rug (gate) and off it (pool door), and at the end in the airlock. The stone is wanted on its post until the very last moment, and on the rug.
- **Wrong plans (both recoverable):** (a) Fire stays on the rug once Water is through the gate, thinking he is "holding it for her". The pool door stays shut in front of her. (b) Fire leaves for good before Earth is through. The gate stays shut in Earth's face, and nothing in the hall can open it, so Fire has to walk back to the pit. (c) Earth drops the stone the moment he reaches it. It lies on the lower hatch and nothing happens until Fire and Water are both on the airlock plates and Earth on the post.
- **Forced order, not readable off the map:** the map shows two doors and a rug. Which state lets whom through, and that Water must go the "wrong" way first, only comes from working it out.

## Likely failures and how players recover

All of these are scripted in `recovery.mjs` (`node levels/hearthrug/recovery.mjs`, 5/5). Each one recovers in place and wins with nobody dead.

1. **Fire lets go before Water is through the gate.** It shuts in front of her. He steps back on.
2. **Water comes off her shelf before Fire has crossed.** The ice melts. Fire waits at the stair head, and she climbs back onto the shelf.
3. **Earth pushes the stone in early**, while Fire is still on the rug. It lies on the shut hatch and falls by itself at the right moment.
4. **Fire steps off while Earth is in mid-hop over the gate's ditch.** The doors sit over two-tile rock ditches, not sludge, so a mistimed toggle never kills anybody. At worst Earth drops into the ditch, and Fire steps back on to let him out.
5. **Fire walks off for good while Earth is still in the airlock.** Fire walks back into the pit and steps on again.

Nothing irreversible can happen too early. The only permanent event is the stone landing on the rug, and the lower hatch lets it fall only when Fire and Water are both in the airlock and Earth is on the post. That means nobody can be west of the pool door when it shuts for good. Someone standing in a ditch when its door shuts is stuck under it only until the door opens again. Fire can always make that happen, and after the drop the gate stays open.

## Shortcuts that were closed

Proved by scripts in `solution.mjs` (`shortcuts`). `check` runs them, and each fails for the reason given:

- **Earth holds the gate on his head so nobody needs the stone.** This is the classic doorstop: Earth stands under the gate as Fire leaves the rug, and the others follow him through. The doorway has a two-tile ditch for a floor, so nobody can stand in it. Earth can overhang the ditch and take the gate on his head (measured: it rests at 30 px), but whoever comes through behind him drops into the ditch and can't climb out past him. *Fails: Fire could not reach his door (stuck in the ditch under the held gate).*
- **Earth preloads the stone and stands in the airlock himself**, so that Water could stay west and two airlock keys are still held. The lower hatch also needs the stone's own post held, and only the stone or Earth can do that. Earth can't be in the airlock and in the hall at once, so the stone never falls. Without the post this would strand Water west of the pool door for good. *Fails: the gate never opens.*
- **Earth crosses the pool without the ice.** The pool is four tiles wide under a one-tile roof, so nobody can jump any of it. *Fails: Earth dies in the water.*

Thought through and not scripted:
- **The pool door held open with a head** (no ? note: its ditch stops it as well). A held pool door would only save Fire a toggle. Anyone who can hold it is already where the next toggle would let them through, and it can't stand in for the stone.
- **The chute's lower hatch can be held** (the one remaining ? note). The only place to stand under it is the upper hatch, inside the chute, at the bottom of a hole in the hall's dead end. Holding it lets "partners follow through" only down into the pit, which skips nothing. A player who drops into the chute while both hatches are shut climbs out (it is two tiles deep).
- **Fire wearing the stone.** The pit is one tile high everywhere, and the upper hatch above the chute is shut whenever Fire is on the rug, so he can never jump in there. The stone can't land on his head.
- **Head-stacks and barriers:** both doors are three tiles tall up to the ceiling. The pool's roof is one tile, and the pad shelf is a dead end.
- **Riding to the hall without Earth's push:** only Earth can move the stone, and only the stone or Fire can hold the rug.

## Length

23.0 s, under the 30 s mark. I designed for 30 and tried three further phases. None of them was real puzzle:
1. **A post phase** (the first build): after the drop, Earth had to stand on the stone's old plate to hold the pool door for Fire and Water. It was a walk to a plate with nothing to decide (18.7 s on its own), and the airlock replaced it.
2. **Fire starts in the hall and drops down the chute** to reach the rug, away from his own exit. Once the lower hatch counts the airlock plates the chute can't open at the start. Before that it was a single forced move with nothing to work out.
3. **A second keeper relieved the same way.** Water would hold a water seat and be relieved by a floating crate through a second hatch. That is the same trick twice, and a float in her seat could never be fetched back, which is a soft-lock risk.

The remaining time is all puzzle: four toggles of the airlock, two crossings of the ice and the drop. The only walk is Fire's trip round, which *is* the commitment.

## Kinship with the campaign

- **Kiln** (`l18_kiln`) has an airlock that needs two of four switches. Here the airlock is driven by one body that only Fire can be, and the puzzle is not which switches but how one keeper gets himself through, which needs a relief that can only arrive after he lets go.
- **Portcullis** (`l56_portcullis`), "somebody has to keep the gate from shutting". There a gate is kept. Here the keeper's job ends with deliberately letting his gate shut, and the stone is let in by that act.
- Nearest in this repo by tags is **Pontoon** (floats that only their wader can move); the shared parts are the lava float and the stone's float. The novelty tool's core-tag warnings (Landing Party, Laid From Home, Headlong) share only the words "only", "lets" and "after". None of those is about an airlock keeper or a relief through an inverted hatch.

Novelty: `PASS (invented)`, with the new key `relief-falls-only-once-the-keeper-has-let-go`.

## Review checklist (answered)

1. Campaign action? No campaign level relieves a keeper through a hatch wired against his own key; the nearest airlock (Kiln) is a switch count.
2. One barrier per element? No element barriers at all (the pool is Water's job, not a wall she clears).
3. Order forced? Yes. Doors are never open together, the stone can't fall until three keys are held, and nobody can stand in for an object (the shortcut scripts).
4. Hidden rule? The doors visibly flip as Fire steps on and off, and the plates show their wiring. The hint names the three-plate drop.
5. Quirk as the level? No; the physics is ordinary plates, doors and a float.
6. Interchangeable roles? No: only Fire stands in lava, only Water freezes and wades, and only Earth pushes the stone or weighs the post.
7. Bookkeeping? One switch and two doors, read by watching them.
8. Padding? See Length.
9. Ending without retry? The ending is a push; nothing in it can be missed.
10. A gem each: Fire on the lava past the rug, Water over the pool, Earth over the stair head.
11. Name: no campaign level is called Hearthrug.
12. Gate held with a head: ditches under both doors; scripted.
13. Rider on a head? Nobody carries anybody, and the pool's one-tile roof leaves no room for a rider.
14. Plate on a one-way ledge? No; every plate stands on rock or over lava.
15. Too long or abstract? 23 s, one switch.
16. Wrong plans exist: see (a)–(c) above.

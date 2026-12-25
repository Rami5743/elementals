# Foothold

**Introduces:** a hole that runs one way for each player. Every hole up is over a one-tile pocket of one element's liquid, so its owner can drop down it but never climb it, and the guest can climb it from the owner's head but never drop down it. Whoever comes down their own hole lands exactly where they are the other's ladder.

Fire + Water, motor off. About 22 s with both gems, par 45 s.

## The map

Downstairs is a short bank with three holes in its two-tile ceiling:

- **the water hole** (x1), over Water's sunk pocket;
- **the lava hole** (x4), over Fire's sunk pocket;
- **the near hole** (x7), over the lava trough. Its hatch is shut until the torch is lit.

Beside the near hole the only crate floats on a stall of lava one step higher. It can be pushed down off the step, under the near hole, and never back up.

Upstairs the flames (x12) guard the torch (x14). Past the torch is one more hole, over a lava pocket in the upstairs floor (x16). It leads to Water's loft, where her exit is. Fire's exit is on the floor beside that pocket.

Each pocket is sunk one tile, so its owner's head is level with the bank and the guest simply walks onto it. From the bank the hole is out of reach: a jump from the floor rises 86 px against the 96 needed, and the two-tile roof beside every hole stops anyone from slipping into its column sideways.

## The intended solution

1. **Fire steps into his pocket** under the lava hole. **Water walks onto his head** and climbs up.
2. **Water puts out the flames**, walks back to the water hole and **drops down it**. She lands in her pocket, which is exactly where she is Fire's ladder.
3. **Fire climbs out**, walks onto Water's head and climbs up the water hole.
4. **Fire lights the torch.** The near hole's hatch opens.
5. Fire is now upstairs and has done everything there is to do there, but Water is stranded below: nobody can lift her from above. **Fire goes back down his own hole** and lands in his pocket as her ladder again.
6. **Water climbs his head** a second time and walks to the upstairs pocket.
7. Fire is the one left below, and the only ladder that can be left behind is the crate. Only Fire can reach it, through his lava. **He hops onto the crate, over it into the stall, and pushes it off its step** so that it floats under the near hole. (Taking the gem in the stall's corner is a hop.)
8. **Fire walks onto the crate and climbs up the near hole.** He then steps into the lava pocket upstairs.
9. **Water walks onto his head and climbs into her loft** (gem in the corner). Fire steps out of the pocket into his exit beside it.

The crate can also be pushed down earlier, any time Fire is in the trough. It is useless until the torch opens the hatch, so the order of step 7 is free and the rest is not.

## Why each player is needed

- **Fire** is the only one who can stand in lava. That makes him Water's only ladder, at the lava hole twice and at the loft hole once. It also makes him the only one who can drop down the lava hole, the only one who can wade the trough to the crate, and the one who lights the torch.
- **Water** is the only one who can stand in water. That makes her Fire's only ladder at the water hole and the only one who can drop down it. Only she puts out the flames in front of the torch.
- Neither can go up a hole alone, and neither can go down the other's.

## The insight

The holes are one-way valves pointing opposite ways for the two players. With no third body, the only way to change storeys is to swap: one goes down their own hole and becomes the ladder, and the other goes up. Being upstairs is not progress in itself. The torch is lit by Fire, upstairs, but the last ladder (the crate) can only be fetched by Fire, downstairs. So the player who climbed second, and has finished the upstairs work, has to give that position up and go back down: first to lift Water, then to fetch the crate for himself. The one sentence: *every hole lets its owner down and the other up, so the first one up has to come back down.*

## Likely failures and how players recover

- **Fire goes up first** on Water's head at the water hole, the obvious first move. The flames stop him at the torch. He drops back down his own hole and lands in his pocket as her ladder, which is exactly the right next move (recovery.mjs case 1).
- **Water stays upstairs** after the flames, waiting for Fire to follow. He can't: nobody is under the water hole. She has to drop down it to be his ladder (case 4).
- **Fire stays upstairs** after the torch, expecting Water to bring the crate. She can't cross his lava pocket or wade the trough. He has to come back down.
- **Fire pushes the crate down before the torch.** Harmless: it waits under the shut hatch. He climbs back over it onto the bank and carries on (case 2).
- **Fire comes down the near hole** (his lava) instead of his own after the torch. He climbs out of the trough and walks to his pocket (case 3).
- Nothing in the level can be lost:
  - the flames and the torch only ever open things;
  - the crate can only ever move toward the place it is needed;
  - every player can always get back down their own hole.

  Dropping down the other player's hole, or walking into the other's liquid, kills, as liquids always do.

## Shortcuts that were closed (each is a script in `shortcuts`)

- **Fire jumps up the water hole from the bank**, without Water. He is 10 px short, and the two-tile roof beside the hole stops him from rising into its column.
- **Water jumps up the lava hole from the bank**, without Fire. The same geometry stops her.
- **Fire takes the crate under the near hole before the torch.** The hatch is shut, so the crate is no ladder yet.
- **Fire stays upstairs and Water goes for the crate.** She dies on his empty lava pocket, the only way to the trough.
- **Fire stands on the floor beside the loft hole, not in his pocket under it.** Water on his head cannot get into the hole's column, so even at the end the ladder has to stand in its own liquid.
- **Pushing the crate the wrong way** is impossible. It starts on a step higher than the near hole's lava, and the stall is two tiles tall, so Fire can never get to its left on its own level.
- **A gate held open with a head** does not apply. The only door is the hatch, and the torch opens it for good. `check` lists no `?` notes.
- **Riders.** No pocket is wider than one tile, and the trough is two tiles tall, so nobody ferries the other anywhere useful on their head.
- **The soft-lock found while building.** An earlier draft held the crate behind a curb that Water's key opened. A crate parked beyond the curb could then only be climbed while Water stood on the key below, and after that nobody was left to lift her. The one-way step replaced the curb, so the crate's only possible resting place is the right one.

## Length

The recorded solution is 21.6 s, under the 30 s mark. Two further phases were tried, and neither was real puzzle:

- **A key for the crate.** A curb held the crate, and Water had to keep it open while Fire pushed. The key was first a plate upstairs and then a plate in her own pocket. It added a wait and no decision, and it created the soft-lock described above.
- **A second upstairs storey worked by the same swap.** It would have been the same move made twice: the walking and re-climbing the review checklist rejects.

The loft at the end was kept because it is the rule's last application rather than a repeat: even at the finish, Fire's home is at the foot of Water's ladder.

## Novelty

`tools/novelty.mjs`: **PASS (invented)**, `own-drop-lands-as-the-ladder`, coined here. The ideas are `own-drop-lands-as-the-ladder`, `every-ladder-stays-below` (no 2-player level had used it) and `twist-backwards`. The tool notes that the core tag shares the words "down" and "first" with Swing Vote's. That level is a light player riding a rope up to throw down her own makeweight. Here there is no rope and no weighing: the swap is forced by which liquid lies under which hole.

## Kinship with the campaign

The nearest is **Lend a Hand** (t03): a human ladder up a cliff, then a lift for whoever stayed below.

Foothold takes that first beat and removes the second. Nobody upstairs can rescue anybody. Each hole only lets its owner down and the guest up, so the rescue always comes from below, by the rescuer giving up the upper storey.

**Mudworks** (l13) and **Bellows** (l15) also have the players trade favours back and forth. Here the trades are not chosen: the liquid under each hole decides who can be whose ladder.

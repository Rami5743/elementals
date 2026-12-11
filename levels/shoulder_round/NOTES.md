# Shoulder Round

**Introduces:** three keys, each hung a body high over a liquid that is not its owner's, so every
key is worked by one fixed pair (Water under Earth, Fire under Water, Earth under Fire) and the
player each pair leaves free is the one who goes through what it opens; the exits are back at the
start, so the ring is walked out one way and home the other (idea `rider-becomes-the-next-carrier`,
coined here, with `key-hangs-over-the-other-lake` and `twist-order`).

Fire + Water + Earth, motor off. Solution 40.8 s, par 85 s. No objects, no element barriers.

The map: the start hall on the left, with Water's pond under a two-tile roof and the **scale** (a
heavy plate) hung at rider height over it; the gate and the three doors in a loft above. A rock
block in the middle with two one-tile tunnels through it: the **lava road** (upper, behind a one-tile
door the scale opens) and the **ford** (lower, a flooded tunnel that Water's pad freezes; the ice
lasts 3 s after the pad is left). The far hall on the right, with two dead-end bays under two-tile
roofs: a lava bay below with Water's **freeze pad** hung at rider height, and a mud bay above with
Fire's **torch** hung at rider height. The torch opens the gate, back in the start hall.

## The intended solution

Out, round the ring one way:

1. **Scale.** Earth climbs onto Water's head by her pond and she wades in under the scale: Earth is
   heavy, the lava-road door opens. Fire, the one left free, climbs the ledges and goes through it
   and along the lava road into the far hall. Water carries Earth back out; he steps off onto the
   ledge, out of her way.
2. **Pad.** Water walks the flooded ford (her own liquid) to the far hall. She takes her gem on the
   step ledge, climbs onto Fire, and he wades into the lava bay with her under the freeze pad: the
   ford freezes. Fire takes his gem at the bay's dead end and stays there holding her on the pad.
3. Earth, the one left free, walks over the frozen ford into the far hall. Fire carries Water out;
   she waits on the right end of the step ledge.
4. **Torch.** Earth climbs to the walkway by the mud bay, takes his gem on the shelf where the lava
   road comes out, and Fire climbs onto his head. Earth wades into the mud under the torch: it
   lights, and the gate in the start hall opens for good. Earth carries Fire back out.

Home, round the ring the other way:

5. **Pad again.** Earth waits on the step. Fire goes down to the lava bay, Water climbs on, and he
   holds her on the pad again while Earth, the one left free, walks home over the ice.
6. Fire carries Water out. She walks home through the ford (it is hers, iced or not); Fire climbs to
   the walkway and goes into the lava road, to the inside of the door.
7. **Scale again.** Earth climbs onto Water by the pond and she wades in under the scale: the door
   opens and Fire, the one left free, comes home through it. Water carries Earth out.
8. Everyone climbs into the loft and through the open gate to their doors (Fire first to the far
   one, then Water, then Earth).

## Why each player is needed

- **Water** is the only one who can stand in the pond (so the only ladder to the scale) and the
  only one who works the freeze pad (so the only maker of the ford). She is also the only one who
  crosses between the halls on her own, and so the one who has to go back and forth to be at
  whichever key needs her.
- **Earth** is the only heavy body (the scale counts the heaviest thing on it, so only he can weigh
  it) and the only one who can stand in the mud (so the only ladder to the torch). He can cross
  between the halls only over the frozen ford.
- **Fire** is the only one who can stand in the lava (so the only ladder to the pad), the only one
  who lights the torch, and the only one who can walk the lava road. He can cross between the
  halls only through the door the scale opens.

Every key needs two players, and each pair is fixed by the liquid under the key and the key
itself, so the third player is always free, and each key opens exactly the road the free one
needs: the scale opens Fire's lava road while Fire is free; the pad freezes Earth's ford while
Earth is free; the torch opens the gate while Water is free.

## The insight

Look at the liquid under each key, not at the key: the liquid picks who is underneath and the key
picks who is on top. Then the roles go round: whoever was on top becomes the one underneath at the
next key, and whoever was free becomes the one on top. And since the gate is back where you
started, everyone has to come home, and home goes round the ring the other way: Earth first (the
pad, while Fire and Water are still in the far hall), Fire last (the scale, once Earth and Water
are both home), with Water swimming between the two.

Counter-intuitive steps: the heaviest player rides on the lightest one, to weigh a scale that hangs
in the air; the first player through the first door is Fire, not the heavy one; and at the end the
two who are already home have to go back into the pond so the last one can come through.

## Likely failures and how players recover

All proved in `recovery.mjs` (each mistake played, then the normal steps finish the level):

1. **Water swims to the far hall first**, meaning to freeze the ford herself. She cannot reach her
   pad without Fire's shoulders, and Earth cannot weigh the scale without hers: she swims back.
2. **Fire rides Water to the scale.** He is not heavy; the door stays shut. He gets off.
3. **The pad pair walks out the moment Earth sets foot on the ice.** The ice holds three seconds
   after Water leaves the pad, and the crossing takes about one: Earth arrives anyway.
4. **After the torch, Water goes home first** to be ready at the scale: Earth is stranded in the far
   hall and the scale needs him. She swims back and the pad round goes ahead.
5. **After the torch, Fire goes into the lava road first** to wait at the door: nobody can freeze the
   ford without him. He walks back out of the road; it is open at the far end.

The deadlock the level could have, Fire home while Earth is still out, cannot happen: Fire only
ever crosses while Earth is on the start side (the scale needs him), and Earth only while Fire is
on the far side (the pad needs him). Nothing is spent: the scale, the pad and the ford work any
number of times, the torch only ever opens the gate, and every bay and tunnel can be walked back
out of. The only deaths are walking into a liquid that is not your own; no step of the plan asks
anyone to stand next to one that might change under them except the ford, whose ice outlasts the
crossing threefold.

## Shortcuts that were closed

- **Water ferries Earth (or Fire) through the ford on her head.** The ford is one tile high: there
  is no room for a rider (shortcut script: Earth is left wedged at the tunnel mouth).
- **Earth walks home on the first freeze.** The ice lasts 3 s after Water leaves the pad, and the
  torch round in between takes about twice that even played perfectly (Fire has to climb out of the
  lava bay, up to the walkway and onto Earth, Earth has to wade there and back and come down
  again). Shortcut script: Earth drowns at the ford.
- **Anyone ferried through the lava road.** One tile high, so no rider; and beyond its door is
  lava, so nobody but Fire gains anything from it.
- **The lava-road door held open with a head** (`check`'s ? note). While the door is open both
  Water and Earth are at the scale, so the only body that can be under it is Fire himself, and he
  has to leave it to carry Water to the pad, so it shuts behind him. Holding it skips nothing.
- **The gate held open with a head** (`check`'s ? note): the torch stays lit, so the gate never
  shuts once opened. Nothing to skip.
- **Light riders on the keys:** the scale is heavy (Fire or Water on Water's head does nothing);
  the pad answers only to Water and the torch only to Fire, whoever carries them.
- **Jumping at a key from the bank:** every key hangs over the middle of a five-tile bay (the
  scale over a four-tile pond, two tiles in) under a two-tile roof, so a jump from the bank comes
  down in the liquid. The rider can't jump off a head under that roof either.

## Kinship with the campaign

The nearest campaign level is **Undercurrent** (Fire and Water carry each other through their
pools while Earth walks above). There the carry is transport: across a pool to the other side.
Here nothing is carried across anything; every carry goes into a dead-end bay and straight back
out, to put a key's owner a body higher, and all three elements carry and are carried, Earth
included (the heavy scale is weighed from Water's head). The puzzle is not the carrying but the
ring it makes: who is left free at each key, and that the way home is the same ring turned round.
The closest level in this repository is **Shoulder Keys** (two players, each key over the other's
liquid), which has no third player and so nobody left free, and no ring to reverse.

Tried first, and kept: an invented idea. The coined key `rider-becomes-the-next-carrier` describes
the ring; `node tools/novelty.mjs shoulder_round` reports PASS (invented).

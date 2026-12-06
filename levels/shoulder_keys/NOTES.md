# Shoulder Keys — design notes

**Introduces:** each player's key hangs a body high over the *other* player's liquid, where nobody
can jump, so it is reached only from the shoulders of that liquid's owner wading in (idea
`key-hangs-over-the-other-lake`).

Fire + Water, motor off. No plates, no element barriers. Two keys: a freeze pad only Water works,
hung over a lava bay, and a torch only Fire lights, hung over a pond. Both lakes are five tiles
wide under a two-tile roof, so nobody jumps into them, and the key hangs in the middle at rider
height.

## The intended solution

1. Both climb the ledges to the gallery. The freeze pad hangs over its lava bay. Water climbs onto
   Fire's head, he wades in, and she passes through the pad: the ford in the lower left freezes
   (20 s after she leaves the pad). He carries her back out to the bank.
2. Down in the hall, Water climbs onto Fire again and he ferries her across the lower lava to the
   left bank. Halfway, under the trapdoor shaft, she hops up off his head for her gem.
3. Water swims into the one-tile tunnel ahead of him; Fire follows over the frozen ford. Both
   climb the well to the upstairs landing.
4. Water's pond lies across the landing with the torch hung over it. Fire climbs onto Water's head
   and she wades through; he lights the torch, which opens the gate to the exits (it stays lit).
   Under the chimney in the pond's roof he hops up for his gem. She sets him down on the far bank.
5. The ford's ice lasts 20 s from the pad (the scripted pair needs under 12 s to get over it, a
   generous clock for a motor-off level), and it can only be frozen again from the pad on the far
   side. By the time the torch is lit it has thawed or is about to. Fire's sure way back is the
   trapdoor at the end of the landing: he drops through it into the lower lava. (A quick pair may
   find the ice still holding and walk back over it instead, which lands Fire on the same bank and
   skips nothing.) Water goes back the way she came, through her pond, down the well and through
   the tunnel, and meets him on the left bank.
6. He ferries her back across the lower lava. Both climb to the gallery again, Water rides Fire
   through the lava bay (past the pad once more) and through the open gate, and steps off into her
   door beside his.

## Why each player is needed

- **Water** is the only one who can work the freeze pad, and the only one who can stand in the
  pond the torch hangs over. Without her the ford never freezes and Fire never reaches the torch.
- **Fire** is the only one who can stand in the lava the pad hangs over, and the only one who
  lights the torch. Without him Water never reaches the pad, never crosses either lava, and the
  gate never opens.
- Every key is out of its owner's reach and inside the partner's liquid, so each player is the
  other's ladder. The carrier never gets anything from the key: Fire carries Water to the ice he
  needs, Water carries Fire to the gate she needs.

## The insight

A liquid is a floor to its owner, and the owner's head is a floor to anyone standing on it. The
key you cannot reach hangs over your partner's lake: you go in on their shoulders. After that the
rest follows: the ride doubles as a ferry, and the ferry has to run both ways, because Water can
never cross lava alone and Fire's ice runs out behind him.

## Likely failures and how players recover

- **Water tries to jump for the pad, Fire for the torch.** Both hang two tiles into a lake under a
  two-tile roof: the jump falls short into the wrong liquid (a restart, early, cheap).
- **The ferry before the pad.** Fire carries Water over the lower lava, then finds the ford is
  water. The pad is back on the other side, where Water cannot go alone: he ferries her back,
  they do the pad, and ferry again. Costs about 15 s.
- **Fire goes over the ford alone and leaves Water behind.** She cannot cross the lava, and he
  cannot light the torch without her pond. He drops through the trapdoor back into the lava and
  fetches her.
- **Fire waits upstairs for the ford.** It has thawed and only refreezes from the pad on the other
  side. He has to see the trapdoor: the way back is down into the lava he walked through.
- **Water tries to go home alone after the torch.** She cannot cross either lava. She has to meet
  Fire on the left bank, where he can carry her.
- **Nothing is lost for good.** The torch stays lit; the ford can be frozen again at any time by
  the same ride; nobody can be stranded upstairs (Fire has the trapdoor, Water the well and her
  tunnel); there are no objects to drop anywhere. Every mistake costs time or, by stepping into
  the wrong liquid, a restart.

## Shortcuts that were closed

- **Water jumps for the pad from the gallery bank**: a running jump carries her one tile under the
  roof and into the lava (script: water dies a tile short of the pad).
- **Fire walks into the ford without the ice**: the tunnel is one tile high, so there is no jump
  over it and no room for a rider (script: fire dies in the ford).
- **Fire jumps for the torch from the landing**: same roof, same tile short, into the pond
  (script: fire dies short of the torch).
- **Fire climbs the trapdoor shaft from the lava**: six tiles up from the lava floor; only a rider
  boosting off his head could get that high, and only Water can be a rider in lava. If Water goes
  up that way, she has only skipped the tunnel she could swim anyway.
- **A rider on the carrier's head** (checklist item 13): Water on Fire in the lava bay reaches
  only the pad and her own gem; Fire on Water in the pond reaches only the torch and his gem. The
  ford's tunnel is one tile high, so nobody is carried over it.

### The notes from `check`

- No `?` notes remain. The gate to the exits opens only on the torch, which stays lit, and it
  latches (the latch changes nothing in play): it never closes on anyone, so it cannot be held.
- No plates anywhere, so checklist item 14 does not arise.

## Kinship with the campaign

The nearest campaign level is **Crosswind** (Fire + Air with mist and water): Air carries a
passenger across liquid. Carrying a partner over your own liquid is a campaign move, and the
ferry here (steps 2 and 6) is exactly that. What is new is what the carrying is *for*: the keys
themselves hang over the other's liquid, so the ride is a ladder to a switch, not a crossing, and
the carrier is always the one who gains nothing from it. **Torchlight** has the torch and the
ice-bridged pool, but each player works their own.

In this repo, **Ford** (2p) has Water freeze her own pool so Fire can stand in it and lift her;
here nobody lifts anybody, the pool is a road, and the pad is unreachable to the one who owns it.

What I tried first: two keys on one floor, with the ice's countdown forcing the torch ride to
come first. A clock tight enough to force that order for a fast team was too tight for a
motor-off level, so the order comes from geography instead: the pad is on the near side, the
torch beyond the ford, and the ferry has to run back.

# Astride

**Introduces:** two plates sunk side by side in a pit one tile deep, over a two-tile pool of one
element's liquid. Only the pool's owner can stand down there, and standing astride the join presses
both: every pit is two keys, and only to one player. A gate that counts keys then prices each
player by the pit they can stand in.

## The map

- **The west hall** (x10–23, floor row 17). Everyone starts here. **Board A** is in its floor: a
  **mud pit** (x11|12, two plates), a **water pit** (x16|17, two plates), and one **rock plate**
  (x19) that anybody can stand on. Fire's and Air's doors (x13, x14) stand between the pits.
- **Gate A** (x24, 3 tall, one tile of sludge under it) leads east. It needs **five** keys out of:
  board A's five plates, the **torch** upstairs, and **board C**'s four plates in the west wing.
- **The east hall** (x25–36) has nothing in it but the **updraft** (x37–38, strength 2: lifts
  Fire, Water and Air) up to the **upper storey** (rows 3–5), and the **grating** at x35 that drops
  back down.
- **Upstairs**: **board B**, a **mist pit** (x27|28) and a **lava pit** (x31|32), two plates each,
  wired to **Gate B**, which needs all four. The **torch** (x21) is at the far west end.
- **Gate B** (x9) leads from the west hall into the **west wing** (x1–8): **board C**, a **water
  pit** (x2|3) and a **mud pit** (x5|6), wired to Gate A; Water's and Earth's doors (x1, x7).

## The intended solution

1. **Earth stands astride the mud pit, Water astride the water pit, Air on the rock plate.** That
   is 2 + 2 + 1 = five keys, and Gate A opens. (One person per plate gives three.)
2. **Fire runs.** Through Gate A, up the updraft, west along the upper storey over the mist pit, and
   **lights the torch**. The torch is a key that never lets go.
3. **Air is free.** With the torch, Earth's two and Water's two make five without her. She leaves
   the rock plate, goes through Gate A and up the updraft (her gem is past the mist pit, by the
   torch).
4. **Fire stands astride the lava pit and Air astride the mist pit.** Gate B, back in the west
   hall, opens.
5. **Earth and Water leave board A** and go west through Gate B into the wing. Gate A shuts behind
   them as soon as they step out of their pits: Fire and Air are now locked on the far side of it.
6. **Earth stands astride the wing's mud pit, Water astride its water pit.** That is four keys on
   board C, plus the torch: Gate A opens again, from the other side of Gate B.
7. **Fire and Air drop through the grating**, walk back through Gate A and over the water pit to
   their doors in the west hall. Earth and Water step out of their pits into their doors.

## Why each player is needed

- **Earth** is the only one who can stand in the mud pits, and each is two of a gate's keys: board A
  cannot reach five without him, and board C cannot reach four.
- **Water**, the same for the water pits.
- **Fire** is the only one who can light the torch, the one key that replaces a body, and the only
  one who can stand in the lava pit: Gate B wants both of its plates.
- **Air** is the only one who can stand in the mist pit (Gate B's other two keys), and she holds the
  rock plate at the start so that Fire can be the one who runs.

Nobody can do two of these: every key is held by a body standing still in the one place it fits.

## The insight

A plate counts once, a body can count twice: the owner standing on the join of two plates in their
own pit is worth two keys. Every gate here wants more keys than one-body-per-plate can give, and
exactly as many as the owners' pits give. Then the order: the keys nobody owns (the rock plate and
the torch) decide **who can be spared**, so the runner must be the one who can make a key that
stays, and the second runner is whoever that key replaces. And the counter-intuitive step: Earth and
Water walking off board A shuts Gate A on Fire and Air, and that is right, because Gate A also
answers to board C in the wing, and only Earth and Water can get there.

## Likely failures and how players recover

- **One body per plate.** Three keys; Gate A stays shut. Nothing is lost.
- **Air runs first** (Fire on the rock plate). Air finds nothing she can do upstairs without the
  torch; Gate A is still open (Fire is on the plate), so she walks back, takes the plate from Fire,
  and Fire goes. Proven by `recovery.mjs` ("Air runs east first").
- **Air leaves the rock plate before the torch is lit.** Gate A shuts with Fire on the far side;
  Fire lights the torch and it opens again. Nothing is lost.
- **Earth and Water wait on board A for Fire and Air to come back.** Then nobody holds board B and
  Gate B stays shut: Earth and Water have to go west first, and that is the twist.
- **Fire and Air come down before Earth and Water are through Gate B.** Gate B shuts in front of
  whoever is left; Fire and Air ride the updraft again (it is always on) and stand in their pits
  again. Proven by `recovery.mjs` ("Fire and Air come down before ...").
- **Anyone steps into somebody else's pit** dies, and the level restarts (the default mode). Every
  pit is one tile deep with rock on both sides, every jump over one is a two-tile gap with three
  tiles of landing, and nobody has to jump over a pit while somebody is waiting on them.
- Nothing can be stranded: the updraft is always on and the grating always lets you down, the torch
  never goes out, and Gate A can always be opened from whichever side Earth and Water are on.

## Shortcuts that were closed

- **Holding Gate A on a head** (so the second runner follows without the torch): one tile of sludge
  under Gate A, so whoever holds it stands at the sludge's edge and nobody gets past them. Shortcut
  script: "Fire holds Gate A on his head and Air follows him" fails (Air cannot get by).
- **Earth or Water going east.** With the torch, the rock plate and the other owner's pit there
  are at most 1 + 1 + 2 = four keys on board A without one of them. Shortcut script: "Water leaves
  for the far side once the torch burns" fails at Gate A.
- **One body per plate**: shortcut script, fails at Gate A.
- **Plates pressed from the bank.** The pit plates hang a tile below the floor everyone else walks
  on, so a body on the bank (even overhanging the pit's edge by its 4 px) is a whole tile above
  their sensors; a jump across a pit goes up, never down into them. The pit plates hang over
  liquid rather than standing on rock, but nothing can be underneath them (the liquid tile is solid
  below its surface), so nobody presses one from below either. The rock plate stands on rock.
- **Gate B can be held open with a head** (check's ? note). It skips nothing: Gate B is only ever
  opened by Fire and Air standing in their upstairs pits at once, and someone standing under it
  only lets the partner behind through on that same opening. Holding it does not let Fire and Air
  leave their pits early to any purpose: Gate A, the only way back west for them, needs Earth and
  Water on board C, which they reach only by going through Gate B themselves.
- **Gate A and Gate B reach the ceiling** (three-tile doors under rock); Air's jump (3.75 tiles)
  cannot get over either. Earth and Water never reach the updraft (they never get east).

## Kinship with the campaign

The nearest campaign level is **Quorum** (gates that open for the right number of keys). There every
plate is one key and anybody's; here the keys are dealt out by the liquid under them, each owner's
pit is worth two, and one gate is opened from two boards on opposite sides of another gate. The
nearest level in this repo is **Straddle** (3 players: one body on a join is two keys, with a
heavy/light pair dealing keys by weight); Astride deals them by liquid and turns them into a relay of
four players and three boards.

I first tried to invent something with no seam at all; the seam-in-a-pit was the first behaviour
I found that no key described.

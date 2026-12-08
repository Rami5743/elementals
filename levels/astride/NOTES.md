# Astride

**Introduces:** two plates side by side in a pit under a grating, over two tiles of one element's
liquid. Only the liquid's owner can go down there (Down through the grating; anyone else would
die), and standing on the join between the two plates presses both. Every pit is two keys, and
only to one player. A gate that counts keys then prices each player by the pit they can stand in.

## The map

- **The west hall** (x10–25, floor row 17). Everyone starts here. **Board A** is in its floor: a
  **mud pit** (x14|15) and a **water pit** (x18|19), each two plates under a grating, and one
  **rock plate** (x21) anybody can stand on. Fire's and Air's doors (x13, x16) stand between the
  pits. At the east end is a **heavy plate** (x23) wired to the **wing gate**. At the west end is
  the **ford**: three tiles of water (x10–12) under a one-tile roof, so nobody can jump it. The ford
  freezes from a pad in the wing.
- **Gate A** (x26, 3 tall, one tile of sludge under it) leads east. It needs **five** keys out of:
  board A's five plates, the **torch** upstairs, and **board C**'s four plates in the wing.
- **The east hall** (x27–36) has the **updraft** (x37–38, strength 2: lifts Fire, Water and Air)
  up to the **upper storey** (rows 3–5), and a **grating** at x35 back down.
- **Upstairs**: **board B**, a **mist pit** (x27|28) and a **lava pit** (x31|32), under gratings,
  wired to **Gate B**, which needs all four. The **torch** (x21) is at the far west end.
- **Gate B** (x9) leads from the west hall into **the wing**: Earth's door (x8), **board C**'s mud
  pit (x6|7, under a grating), the **wing gate** (x5, opened only by the heavy plate), then
  Water's door (x4), board C's **water pit** (x2|3, one deep, open: nobody else ever goes there),
  and the **freeze pad** (x1) for the ford.

## The intended solution

1. **Earth drops into the mud pit and stands astride it, Water the same in the water pit, Air on
   the rock plate.** That makes 2 + 2 + 1 = five keys, and Gate A opens. (One person per plate gives
   three.)
2. **Fire runs.** He goes through Gate A, rides the updraft, walks west along the upper storey over
   both gratings, and **lights the torch**. The torch is a key that never lets go.
3. **Air is free.** The torch plus Earth's two and Water's two make five without her. She goes
   through Gate A and up.
4. **Fire stands astride the lava pit and Air astride the mist pit.** Gate B opens.
5. **Earth climbs out and walks east to the heavy plate.** His weight opens the wing gate. (Gate A
   shuts as soon as he leaves his pit. That is fine: Fire and Air are upstairs.)
6. **Water climbs out and goes west**: wading her own ford, through Gate B, through the wing gate
   Earth is holding, through her own pit and up onto **the freeze pad**. The ford freezes behind
   her.
7. **Earth leaves the heavy plate** (the wing gate shuts, with Water inside) and walks the whole
   hall back west, over the frozen ford, through Gate B, and drops into the wing's mud pit. Water
   steps off the pad into her water pit. Board C is four keys plus the torch, so **Gate A opens
   again**, from the far side of Gate B.
8. **Fire and Air drop through the grating**, walk back through Gate A and over board A's gratings
   to their doors. Earth and Water climb out into theirs.

## Why each player is needed

- **Earth** is the only one who can stand in the mud pits. Each is two of a gate's keys: board A
  cannot reach five without him, and board C cannot reach four. He is also the only weight the
  heavy plate answers to: without him nobody gets through the wing gate to Water's pit.
- **Water** is the only one who can stand in the water pits. She is also the only one who can
  freeze the ford, and Earth cannot get west without that.
- **Fire** is the only one who can light the torch, the one key that replaces a body. He is also
  the only one who can stand in the lava pit, and Gate B wants both of its plates.
- **Air** is the only one who can stand in the mist pit (Gate B's other two keys). She holds the
  rock plate at the start so that Fire can be the one who runs.

## The insight

A plate counts once, but a body can count twice: an owner standing on the join of two plates in
their own pit is worth two keys. Every gate here wants more keys than one-body-per-plate can give,
and exactly as many as the owners' pits give. The keys nobody owns (the rock plate and the torch)
decide **who can be spared**. So the first runner has to be the one who can make a key that stays,
and the second runner is whoever that key replaces.

Then Earth and Water have to cross over each other's help to reach the wing. Earth's weight lets
Water in at the far end of the hall from where Earth himself needs to go. Water's freeze lets Earth
over, but the pad is inside the wing, so Water has to be let in first. Both of them leaving board A
shuts Gate A on Fire and Air, and that is the right move: Gate A also answers to board C in the
wing, and only Earth and Water can get there.

## Likely failures and how players recover

- **One body per plate.** That gives three keys, and Gate A stays shut. Nothing is lost.
- **Air runs first** (Fire on the rock plate). Air finds nothing she can do upstairs without the
  torch. Gate A is still open (Fire is on the plate), so she walks back, takes the plate from Fire,
  and Fire goes. Proven by `recovery.mjs` ("Air runs east first").
- **Air leaves the rock plate before the torch is lit.** Gate A shuts with Fire on the far side.
  Fire lights the torch and it opens again.
- **Earth and Water wait on board A for Fire and Air.** Then nobody holds board B and Gate B stays
  shut. Earth and Water have to go west first.
- **Water goes into the wing first without Earth on the heavy plate.** The wing gate is shut. She
  waits, or goes back.
- **Water goes to her pit and never to the pad.** Earth waits at the ford's edge (it is visibly
  water, and the roof over it means nobody can try to jump it). Water walks back to the pad.
- **Earth walks onto the heavy plate's side of the hall and Water is slow.** The wing gate waits
  for her as long as Earth stands there. The ford stays frozen for 20 seconds after Water steps
  off the pad, far longer than Earth's walk back.
- **Fire and Air come down before Earth and Water are through Gate B.** Gate B shuts in front of
  whoever is left. Fire and Air ride the updraft again (it is always on) and stand in their pits
  again. Proven by `recovery.mjs`.
- **Crossing someone else's pit.** Nobody ever jumps one. Every pit anyone but its owner passes is
  under a grating, which is a floor from above. Only Down takes you through it, so walking,
  stopping and jumping on a stranger's grating is safe, even right over its owner. Proven by
  `recovery.mjs` ("Everyone tramples everyone else's gratings": Fire and Air on both of board A's
  gratings, Fire and Air on each other's upstairs, Water on Earth's in the wing). The only open pit
  is Water's own in the wing, where nobody else goes. The ford has a one-tile roof, so it is never
  jumped: it is waded by Water and walked by Earth once frozen. The one hop left is the single tile
  of sludge under Gate A, made while the gate is fully open, with three tiles of floor on each side.
- Nothing can be stranded: the updraft is always on and the grating always lets you down, the torch
  never goes out, the heavy plate and the pad can be used again, and Gate A can always be opened
  from whichever side Earth and Water are on.

## Shortcuts that were closed

- **Holding Gate A on a head** (so the second runner follows without the torch). There is one tile
  of sludge under Gate A, so whoever holds it stands at the sludge's edge and nobody gets past them.
  Shortcut: "Fire holds Gate A on his head and Air follows him" fails (Air cannot get by).
- **Earth or Water going east.** Without one of them, board A gives at most torch + rock plate +
  the other's two = four keys. Shortcut: "Water leaves for the far side once the torch burns" fails
  at Gate A.
- **One body per plate.** Shortcut fails at Gate A.
- **Skipping the freeze.** Water does not pass the pad on her way to her pit (it lies beyond the
  pit). Shortcut: "Water goes west without freezing the ford" fails: Earth waits at the ford for
  good.
- **Plates pressed from above or below.** Pit plates lie a tile under their grating, so nobody
  standing or jumping on the grating reaches their sensors. Nothing can be below them (the liquid
  is solid underneath). The rock plate stands on rock.
- **Gate B can be held open with a head** (check's ? note). It skips nothing. Gate B is only ever
  opened by Fire and Air standing in their pits at once, and holding it only lets a partner through
  on that same opening. Fire and Air leaving early gains nothing: their only way back west is Gate
  A, which needs Earth and Water already on board C.
- **The wing gate can be held open with a head** (check's ? note). It skips nothing. It opens only
  while Earth is on the heavy plate. A head under it only lets Earth step off the plate a moment
  sooner. Earth still has to walk back west over the ford, which only Water's pad freezes, and
  nobody else needs to go through the wing gate.
- **Gates reach the ceiling** (three-tile doors under rock). Air's jump (3.75 tiles) clears none of
  them. Earth and Water never reach the updraft (they never get east).

## Kinship with the campaign

The nearest campaign level is **Quorum** (gates that open for the right number of keys). There every
plate is one key and anybody's. Here the keys are dealt out by the liquid under them, each owner's
pit is worth two, and one gate is opened from two boards on opposite sides of another gate. The
nearest level in this repo is **Straddle** (3 players: one body on a join is two keys, with a
heavy/light pair dealing keys by weight). Astride deals the keys by liquid, turns them into a relay
of four players and three boards, and makes Earth and Water trade a weight for a freeze on the way.

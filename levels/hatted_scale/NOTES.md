# Hatted Scale

**Introduces:** the stone takes the rider's seat. A heavy plate hangs one body above a trapdoor
that drops anything heavy on its feet, so only a heavy rider on Water's head can weigh it. Earth on
her head is the obvious rider, and it opens the gate with nobody free to use it; the stone, worn as
a hat, is the rider that lets Earth walk.

Water + Earth, motor off. Solution 21.5 s, par 45 s. One gem each.

## The map

- **The ladder corner** (x 1-3). Water's exit stands at x 1 behind a door (`water_door`) that
  only the post inside the far room opens. The attic's open end is a ledge at x 4, three tiles up:
  Earth reaches it only from Water's head (2.38 tiles of jump from her head, 3 from the floor).
- **The attic** (x 5-13): a one-tile crawl with the stone in it. Only Earth can push it; off the
  attic's right end it falls into the well.
- **The well** (x 14-16): a dip one tile deep floored with a grating, a cellar under it. A stone
  in the well can never be pushed out of it (one-tile walls), and wherever it lies Water can drop
  through a free tile of the grating, walk under it in the cellar and jump up: it lands on her
  head. Players walk through the dip (step down, hop up).
- **The bay** (x 18-21): a trapdoor (a wide door wired to a heavy plate lying on it) over a pit,
  with the scale (a heavy plate) hung at rider height over its middle. The trapdoor's plate reads
  only what stands on its own feet, so Water walks it carrying the stone or Earth, and Earth on his
  own feet drops through. The pit is two tiles high and has a step and a grating (x 22) out into the
  hall on the gate side, so anybody who falls in climbs out by the gate.
- **The gate** (x 25), open while the scale **or** the post is weighed.
- **The room.** The post (a heavy plate, x 32) lies in front of a low shelf (x 33-37) whose
  underside is a one-tile passage: anything worn under it is scraped off onto the post. The post
  holds the gate, Earth's door on the shelf top (x 35, his exit behind it) and Water's exit door.

## The intended solution

1. **Water is the ladder.** She stands under the attic's ledge; Earth climbs onto her head and
   jumps up into the attic.
2. Earth pushes the stone along the attic and off its end into the well, steps off after it and
   climbs out of the well on the far side.
3. **Earth walks out onto the trapdoor**, which drops him into the pit; he climbs out by the gate.
   (He cannot stand in the bay at all.) He takes his gem on the way, jumping up beside the gate.
4. Water drops through the well's grating into the cellar, walks under the stone and jumps:
   **the stone is on her head.**
5. She carries it onto the trapdoor and stands under the scale. **The stone weighs the scale**,
   the gate opens, and Earth walks in and stands on the post, which holds the gate himself.
6. Water leaves the scale (taking her gem over the trapdoor with a jump) and walks in, still
   wearing the stone.
7. **Earth gives up the post**: he steps up onto the shelf, out of her way.
8. Water walks under the shelf. The shelf scrapes the stone off behind her **onto the post**, and
   from now on the stone holds the gate, Earth's door and Water's door for good.
9. The stone now blocks the passage back, so Water goes on to the room's end, jumps up onto the
   shelf and comes back over it **through Earth's door**, past Earth, down past the stone, out
   through the gate, over the trapdoor and the well, all the way home to her door at the start.
10. Earth goes in through his door.

## Why each player is needed

- **Earth** is the only one who can push the stone, out of the attic into the well. He is also the
  only heavy body that can hold the gate from inside (the post is a heavy plate).
- **Water** is the only one who can stand in the bay at all (the trapdoor drops Earth), the only
  one who can carry anything there, and the ladder Earth needs into the attic.
- Neither can open the gate for themselves: the scale needs a heavy rider on Water, and the post
  is on the far side of the gate it opens.

## The insight

The scale wants something heavy riding on Water. Earth riding Water is the first thing everybody
tries (they have just done exactly that to get Earth into the attic), and it works: the gate opens.
But with Earth up there nobody is free to walk through it, and Earth jumping off shuts it again and
drops him through the trapdoor. The weight has to be the stone instead, and the stone is only ever
moved by Earth and only ever carried by Water: Earth puts it where Water can wear it, and Water
wears it in Earth's place. The second half asks the same question the other way round: the post
needs a weight that is not Earth, so that Earth can leave it, and the stone Water is wearing has
to be taken off her head and left there, which means Earth stepping off his post first, and
Water then finding her way home round the stone she has just parked.

## Likely failures and how players recover

- **Earth rides Water to the scale** (the wrong plan). The gate opens; nobody can use it. If Earth
  jumps off he lands on the trapdoor and drops into the pit; he climbs out by the gate and cannot
  get back across the trapdoor on his own, so Water fetches him: he climbs onto her head beside
  the gate, she walks him back across the trapdoor and down into the well, and he hops off onto
  the floor under the attic. Proven by `recovery.mjs` (1).
- **Earth walks out to stand under the scale himself**, following Water where only she can go. The
  trapdoor drops him into the pit and he climbs out by the gate, where he has to be anyway.
  `recovery.mjs` (2).
- **Water presses Down on the pit's grating by the gate wearing the stone.** She drops into the
  pit and the stone stays on the grating; she jumps up under it from the step and wears it again.
  `recovery.mjs` (3). Pressing Down on the well's grating wearing it is the same.
- **Earth stays on the post** while Water walks in: he stands in front of the shelf's passage and
  she cannot pass. He steps up onto the shelf.
- **Water walks home the way she came** after the scrape: the stone is in the passage behind her.
  The only way back is up onto the shelf at the room's end and through Earth's door, which the
  stone is now holding open.
- **The stone cannot go the wrong way in the attic.** Earth can only enter it at the ledge, left
  of the stone, and the crawl is one tile high, so he can never get past it: the stone only ever
  leaves the attic into the well.
- Nothing in the level can be lost for good: the stone is only ever in the attic, in the well, on
  Water's head, on a grating or on the post, and from every one of those it can be worn again or is
  already where it is wanted. Everybody who falls (into the well, the cellar, the pit) climbs out.

## Shortcuts that were closed

- **Earth rides Water to the scale and runs for the gate** (`shortcuts` 1): fails, Earth cannot
  reach the post (the gate shuts the moment he leaves Water's head, and the trapdoor drops him).
- **Earth leaps at the scale from the rim** while hatless Water waits at the gate (`shortcuts`
  2): a leap touches the scale for a few ticks, the gate never opens enough to pass, and the
  trapdoor drops him. This is why the bay is a trapdoor and not a floor: on a floor Earth could
  bounce under the scale and keep the gate flickering open.
- **Earth climbs into the attic without Water**: the ledge is three tiles above the floor; Earth
  jumps 2.38.
- **The `?` notes.** `gate` can be held with a head: holding it with a head is the same job as
  standing on the post (Earth holding the gate for Water from inside), and it skips nothing: the
  stone still has to be scraped off onto the post, because the post is what opens both exits.
  (In an earlier layout the hatted Water did follow Earth through the gate resting on his head;
  that is the post's job done another way and changes nothing after it.) `earth_door` and `water_door` open only with
  the stone on the post, and from then on they stay open: nothing to hold.

## Kinship with the campaign

The nearest campaign level is Dumbwaiter (a stone delivered by a machine onto a plate). Here the
"machine" is Water's head: the stone is a hat (as in the crate-hat levels), but what is new is the
scale that reads only a rider, where the partner's own body is the obvious, wrong rider. Within
this repo, Light Porter and Heavy Hat wear objects too; neither has a lock that a partner riding on
the carrier opens and cannot use.

Novelty: `node tools/novelty.mjs hatted_scale` says PASS (invented) for
`stone-hat-relieves-the-rider`.

## Weak spots (honest)

- The solve is 21.5 s, short of the 30 s aimed at: the level has two clear phases (stone to the
  scale, stone to the post) but they are compact.
- The ladder corner and the second half's walk home are simple errands around the two ideas.

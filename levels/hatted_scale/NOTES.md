# Hatted Scale

**Introduces:** the stone takes the rider's seat, and then gives it back. A heavy plate hangs one
body above a trapdoor that drops anything heavy, so only a heavy rider on Water's head can weigh
it. Earth on her head is the obvious rider, and at the first scale it opens the gate with nobody
free to use it; the stone, worn as a hat, is the rider that lets Earth walk. Once the stone has gone
onto the post, a second scale (whose door latches) wants a rider again, and Earth is the only weight
left: the stack that was wrong at the first scale is the answer at the second, and it carries Earth
home over the first trapdoor as well.

Water + Earth, motor off. Solution 31.0 s, par 60 s. One gem each. The map is written by
`gen.mjs` in this folder (`node levels/hatted_scale/gen.mjs`).

## The map

- **The ladder corner** (x 1-3). The attic's open end is a ledge at x 4, three tiles up: Earth
  reaches it only from Water's head.
- **The attic** (x 5-13): a one-tile crawl with the stone in it. Only Earth can push it; off the
  attic's right end it falls into the well.
- **The well** (x 14-16): a dip one tile deep floored with a grating, the cellar under it. Wherever
  the stone lies in it, Water drops through a free tile of the grating, walks under it in the cellar
  and jumps: it lands on her head. West of the cellar a one-tile tunnel leads through `home_door`
  (x 12) to **home**, a cell with both exits (x 9-11).
- **The bay** (x 18-21): the first trapdoor (a wide door wired to a heavy plate lying on it) over a
  pit, with **the scale** hung at rider height over its middle. The trapdoor's plate reads only what
  stands on its own feet, so Water walks it carrying the stone or Earth, and Earth on his own feet
  drops through. The pit's only way out is a step and a grating on the gate side (x 22).
- **The gate** (x 25), open while the scale **or** the post is weighed.
- **The room and the stairs.** The post (a heavy plate, x 32) lies at the mouth of a one-tile
  passage under a staircase (x 33-37, one column and two rows a step). The passage scrapes off
  anything worn on a head, onto the post; it is the only way on. From its far end (x 38) the stairs
  climb west to **the loft** (rows 4-6).
- **The loft.** The second trapdoor (x 14-23, its west end against the wall) with **the second
  scale** hung at rider height over its west end (x 14-15). Under it is a pit with a step and a
  grating out at its east end (x 24), and a **hatch** in its floor (x 22-23) over the hall by the
  gate. `home_door` and the hatch both open, and latch, only when the post and the second scale
  are weighed **at the same moment**.

## The intended solution

1. **Water is the ladder.** Earth climbs onto her head and up into the attic.
2. Earth pushes the stone off the attic's end into the well and goes round to the gate: the
   trapdoor drops him into its pit, and he climbs out by the gate (taking his gem on the way).
3. Water drops into the cellar, walks under the stone and jumps: **the stone is on her head.**
4. She carries it onto the trapdoor and under the scale. **The stone weighs the scale**, the gate
   opens, and Earth walks in and stands on the post, which holds the gate himself.
5. Water leaves the scale (taking her gem over the trapdoor) and walks in, still wearing the stone.
6. **Earth gives up the post**: he walks on under the stairs, out of her way, and climbs them.
7. Water walks under the stairs after him. The passage scrapes the stone off **onto the post**,
   which holds the gate for good. The stone can go no further: it is spent.
8. Water climbs the stairs too. Earth waits at the second trapdoor's east edge; **he climbs onto
   Water's head** and she carries him over the trapdoor (it reads only her feet) to the second
   scale. Post and scale are weighed together: `home_door` and the hatch open and latch.
9. Earth walks off her head onto the trapdoor, which drops him into the pit and through the hatch
   into the hall by the gate. Water goes down the grating and the hatch after him.
10. **The ride home.** The first trapdoor still drops Earth, and its pit lets him out only on this
    side, so he climbs onto Water's head again and she carries him west over it and down into the
    well. He hops off, both drop through the grating into the cellar and go west along the tunnel
    through `home_door` into their exits.

## Why each player is needed

- **Earth** is the only one who can push the stone, out of the attic into the well. He is the only
  heavy body that can hold the gate from inside (the post is a heavy plate), and at the end the
  only weight left for the second scale.
- **Water** is the only one who can stand on either trapdoor, the only one who can carry anything
  over them (the stone, and Earth twice), and the ladder Earth needs into the attic.
- Neither can open any lock alone: the scales need a heavy rider on Water, the post is on the far
  side of the gate it opens, and the way home needs the post and the second scale at once.

## The insight

The scale wants something heavy riding on Water. Earth riding Water is the first thing everybody
tries (they have just done exactly that to get Earth into the attic), and it works: the gate opens.
But with Earth up there nobody is free to walk through it, and Earth jumping off shuts it again and
drops him through the trapdoor. The weight has to be the stone instead: Earth puts it where Water
can wear it, and Water wears it in Earth's place.

The second half turns this round. The stone must end on the post, and the only way on scrapes it
there whatever the players intend, so when the second scale asks for a heavy rider the stone is
spent and Earth is the only answer: the stack they rejected at the first scale is right at the
second, because that lock latches and nobody has to walk through anything while it is held. And
because the first trapdoor has not changed, the stack is how Earth gets home too.

## Likely failures and how players recover

All of these are played by `recovery.mjs` (`node levels/hatted_scale/recovery.mjs`), which makes
each mistake, lets the level's own steps pick up from wherever it left the players, and wins.

- **Earth rides Water to the first scale** (the wrong plan). The gate opens; nobody can use it.
  If Earth jumps off he drops into the pit and climbs out by the gate, and cannot get back over the
  trapdoor on his own, so Water fetches him back on her head. (1)
- **Earth walks out to stand under the first scale himself.** The trapdoor drops him into the pit
  and he climbs out by the gate, where he has to be anyway. (2)
- **Water presses Down on the pit's grating by the gate wearing the stone.** She drops into the pit
  and the stone stays on the grating; she jumps up under it from the step and wears it again. (3)
  The well's grating is the same.
- **Earth walks out over the second trapdoor towards its scale by himself.** It drops him into the
  pit under it; the hatch is shut until the door home has opened, and he climbs out by the step and
  the grating at its east end. (4)
- **Water goes down the grating before giving Earth his ride.** Same pit, same way out. (5)
- **Earth walks home over the first trapdoor instead of riding.** It drops him into its pit, he
  climbs out by the gate again, and climbs onto Water's head there after all. (6)
- **Earth stays on the post** while Water walks in: he stands in the passage's mouth and she cannot
  pass. He walks on under the stairs.
- Nothing can be lost for good: the stone is only ever in the attic, in the well, on Water's head,
  on a grating or on the post, and from each it can be worn again or is already where it is wanted.
  Every pit and dip has a way out, and the only way off the loft before the door home opens is into
  the second pit, which has its own way back up. (An earlier draft had an open hole in that pit's
  floor; the stone on the post blocks the passage back to the stairs, so a fall through it was a
  dead end. The hole is now the latched hatch.)

## Shortcuts that were closed

All are scripts in `shortcuts` in `solution.mjs`, and `check` proves each fails:

- **Earth rides Water to the first scale and runs for the gate**: the gate shuts the moment he
  leaves her head, and the trapdoor drops him.
- **Earth leaps at the first scale from the rim** while hatless Water waits at the gate: a leap
  touches the scale for a few ticks, the gate never opens enough to pass, and the trapdoor drops
  him. This is why the bay is a trapdoor and not a floor.
- **The gate held open on a head** (the `?` note on `gate`): Earth stands in the gateway as Water
  leaves the scale, so the gate rests on him; Water drops the stone in the well, comes back hatless
  and follows him through, and both go up and do the stack at the second scale. It fails: the
  door home and the hatch need the post weighed at the same moment as the second scale, and with
  the stone left outside the only heavy body is Earth, who is on Water's head. Holding the gate
  with a head is otherwise just the post's job done another way: the stone still has to be carried
  in and scraped onto the post.
- **Earth leaps at the second scale from the grating** at the trapdoor's east rim, and **jumps at it
  from the trapdoor itself** before it drops him: the second trapdoor opens from its east end (wide
  doors shrink towards their west end; measured, Earth walking west on one stays ahead of the edge
  about 18 ticks), and the scale hangs at its far west end, eight tiles from the rim. Neither reaches.
- **The stone cannot reach the loft**: the only way there is the one-tile passage, which scrapes it
  onto the post; the staircase is solid to the ceiling over it, and the post's room is shut off from
  the loft by four rows of rock.
- **Earth climbs into the attic without Water**: the ledge is three tiles above the floor; Earth
  jumps 2.38.
- `earth`'s co-op test: the exits are in a cell behind `home_door`, so nobody is home at the start.

## Review checklist, items 12-16

12. **Gate held with a head:** the one `?` note (`gate`) is scripted above and fails. `home_door`,
    the hatch and the trapdoors latch or never need holding.
13. **A rider goes where only the carrier should:** Earth rides Water three times. On the loft the
    ceiling is a tile above his head and the second scale is what he is there to press. In the hall
    nothing hangs within reach of a rider (the hatch is in a ceiling seven rows up). A rider cannot
    enter the passage: it is one tile high and knocks him off, as it scrapes the stone.
14. **Plates on one-way ledges:** none. The post is on rock; the trapdoor plates lie on their doors;
    the scales hang in the air over closed trapdoors, with nothing under them but the pits.
15. **Too long or abstract:** 31 s scripted. Every phase changes what the players do (ladder,
    stone hat, post hand-over, scrape, stack at the latch, ferry); the stairs take about four
    seconds. Nothing is a mechanism the campaign has not shown.
16. **Something to do besides the solution:** the stack at the first scale is the wrong idea
    everybody has first, walking out under either scale is the second, and carrying the stone up
    to the loft (impossible) is the natural plan for the second scale.

## Kinship with the campaign

The nearest campaign level is Dumbwaiter (a stone delivered by a machine onto a plate). Here the
"machine" is Water's head: the stone is a hat (as in the crate-hat levels), but what is new is the
scale that reads only a rider, where the partner's own body is the obvious, wrong rider, and then
the right one once the stone is spent. Within this repo, Light Porter and Heavy Hat wear objects
too; neither has a lock that a partner riding on the carrier opens and cannot use, nor a second
lock that only that partner can open.

Novelty: `node tools/novelty.mjs hatted_scale` says PASS (invented) for
`stone-hat-relieves-the-rider` and `stone-on-the-post-leaves-earth-the-rider`.

## Weak spots (honest)

- The solve is 31.0 s, only just over the 30 s mark; the stairs are a few seconds of transit.
- The pits under both trapdoors are two rows high, so climbing out onto their one-tile steps wants
  a start pressed against the step's face (the same as the first pit has always needed). Worth a
  human playtest, as are the one-tile stairs.
- The ride home ends in a one-tile tunnel to the exits: Earth has to go in first (his exit is the
  far one), or Water steps back out to let him past.

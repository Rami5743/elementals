# Down by the Door

**Introduces:** a gale you cannot go down, and a door that takes you down it. Four one-tile shafts
are filled with a strength-2 updraft from two rows below their mouths. Fire and Air hang in it for
ever; Earth falls straight through. Each shaft has a portcullis hanging over it, and a shutting door
does not rest on a body in mid-air: it drives it down through the wind to the floor below. So the
door that is *open* when you ride a shaft up has to be *shut on you* to take you down, and nobody
can shut it on themselves.

Group: Fire + Earth + Air. Motor challenge: off (no timing, no jump that can kill, no clock).

## The intended solution

1. **Shaft 1.** Fire and Earth start in a one-tile crawl that ends at shaft 1, Earth in front. Air,
   in the hall beside it (no way between the two), stands on the plate at the far end of her hall.
   Shaft 1 opens.
2. Earth walks into it and falls through the gale to the pen below.
3. Fire walks in and *hangs* in the gale. He cannot go down.
4. **Air steps off her plate.** The portcullis shuts and pushes Fire down to the pen.
5. Fire melts the ice wall of the pen (the level's one element barrier).
6. **Shaft 2.** Earth walks to the heavy scale (on the way his gem, above the floor at x19). The
   scale opens shaft 2 in Air's hall; Air walks in and hangs.
7. **Earth steps off the scale.** Shaft 2 shuts on Air and drives her down.
8. **Shaft 3** rises from the bottom hall to the exit loft. Its gale runs the whole height, so a
   rider comes out on the loft floor. It opens on the scale, or on a lever on top of a three-tile
   pillar in the loft, which only Air can jump onto. Earth stands on the scale again; Fire (gem
   beside the shaft) rides up, then Air.
9. Earth cannot ride the gale, and Fire cannot carry him (measured: Fire with Earth on his head
   does not rise at all at 2.0; Air with Earth on her head does). And Earth cannot hold the scale
   and ride. So **Air jumps onto the pillar and pulls the lever** (shaft 3 now stays open), and has
   to go back *down* for Earth.
10. **Shaft 4**, from the loft back down to the bottom hall, opens on a plate in the loft. Fire
    stands on it, Air walks into the gale and hangs, and **Fire steps off**: the door drives Air
    down. This is step 4 with the roles swapped.
11. Earth leaves the scale (the lever holds shaft 3 open), climbs on Air's head, and Air carries him
    up shaft 3. He walks off her head in the loft. Air takes her gem over Fire's door, and everyone
    goes home.

Recorded solution: 32.6 s (par 65 s), three gems.

## Why each player is needed

- **Earth** is the only one the gale cannot hold, so he is the first one down and the only one who
  can be below to work the heavy scale that opens shaft 2 (and, at first, shaft 3). He has to step
  *off* it to send Air down, then *on* again to let the others up, and off again to be carried.
- **Air** is the only one in the upper hall to work its plate, the only one who jumps high enough
  for the pillar lever, and the only one who can carry Earth in the gale. She sends Fire down by
  stepping off, and makes the climb twice.
- **Fire** hangs in shaft 1 to be sent down, melts the ice pen so Earth can reach the scale, and in
  the loft is the one who shuts shaft 4 on Air: Air cannot stand on the plate and hang in the shaft
  at once.

## The insight

Opening a shaft is not how you get down it. Everyone tries "open the door, step in" first and just
hangs there; the move is for the partner holding the key to **let go**. The second half asks the
same thing in a new place: the obvious "Air carries Earth up" is impossible while Earth holds the
scale, so Air has to open shaft 3 from the top and be *sent down* by Fire to fetch him.

The core tag shares words with Sieve's ("stone must pass the shaft door to be set down on it"), but
Sieve is about a stone set down on a closing door; here the door is a down-lift for players held up
by wind, and it only works on someone a partner shuts it on.

Wrong plans worth naming: (1) stand on the key and wait for the rider to drop (they hang until you
step off); (2) Fire carries Earth up shaft 3 (the stack does not move); (3) Air rides shaft 3 back
down (its gale holds her above the mouth and the door shuts under her); (4) Earth leaves the scale
before the lever is pulled (shaft 3 shuts).

## Likely failures and how players recover

All proven by `recovery.mjs` (each plays the mistake, then the normal steps, and wins):

- **Air steps off her plate before anyone is in shaft 1.** The shaft shuts with Fire and Earth in
  the crawl; she steps back on.
- **Fire rides up shaft 3 the first time it opens** (Earth on the scale for Air's descent). The
  gale carries him clear of the mouth, so when Earth steps off the door shuts under him, not on
  him: he waits in the loft. Nothing lost.
- **Earth leaves the scale for shaft 3 before the lever is pulled** ("Air, carry me up now").
  Shaft 3 is shut and Air is below; Earth goes back to the scale.
- **Fire stands on the loft plate too early**, so shaft 4 is open when Air crosses it on her way to
  the lever: she drops into its gale and he sends her down before the lever is pulled. Earth is
  still on the scale, so she rides up again, pulls it, and Fire sends her down again.
- Nothing can be lost for good: no object, no meltable bridge on the path, no clock, and every
  shaft opens again from where its operator now stands.

## Shortcuts that were closed

- **Earth rides Fire down shaft 1.** Earth standing on a hanging Fire sinks them both, which would
  skip Air stepping off. The crawl to shaft 1 is one tile high with Earth in front, so Fire can
  never be in the shaft before Earth has fallen. Shortcut script: *Fire gets to shaft 1 before
  Earth*.
- **Fire carries Earth up shaft 3**, so Air never makes the second trip. At strength 2.0 a Fire
  with Earth on his head does not rise (it does at 2.7, which is why every gale here is 2.0).
  Shortcut script: *Fire, not Air, carries Earth up shaft 3* (with the lever pulled, Fire stands in
  the open gale with Earth aboard for over 15 s and does not move).
- **Air comes back down shaft 3** instead of being sent down shaft 4. Shaft 3's gale reaches the
  loft floor, so a rider hangs *above* its mouth and the door shuts under her. Shortcut script.
- **Fire pulls the lever.** He cannot reach the top of the three-tile pillar (2.69-tile jump), and
  when he is in the loft alone nobody is there to stand on. It would not help anyway: Air would
  still have to come down for Earth.
- **Held-open gates (`?` notes for all four doors).** These doors close downward into their
  shafts, and the only bodies that can be inside a closing shaft door are riders hanging in its
  gale, which it pushes down rather than resting on (measured: that is the level's whole
  mechanism). Nobody can stand in a shaft (Earth falls through it), the closed doors end three
  tiles above the bottom-hall floor, and holding a shaft *open* only lets someone go *up* it, which
  each of them may do anyway when open. So holding skips nothing.
- **Plates sit on rock**: Air's plate and the loft plate on their floors, the scale on the
  bottom-hall floor; the lever stands on the pillar.
- **Air reaching shaft 1, or the crawl reaching shaft 2**: Air's hall and the crawl are separated by
  rock; the only links between the floors are the four shafts.

## Kinship with the campaign

The nearest campaign levels are **Updraft** (l62), a gale that blows for a few seconds to carry
the party up, and **Hoist** (l72), a gale that lifts Earth. In both the wind is the way up. Here the
wind is what stops you going *down*, and the door is the lift: the action, a partner shutting a
portcullis on you so it carries you down through a gale, is not in the campaign.

Tried first: a gate held open by Air hovering in an updraft in its own doorway (measured: the
closing door shoves a hovering body down into the sill instead of resting on it). That
measurement became this level. A first version opened shaft 3 from a turbine with a 15-second
run-down; it became a lever on a pillar so there is no clock in a motor-off level.

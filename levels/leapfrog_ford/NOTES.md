# Leapfrog Ford (`leapfrog_ford`) — Fire + Water + Earth + Air

**Introduces:** a ford laid in stripes of two liquids, every stripe too wide for its owner to jump,
so a pair crosses only as a stack whose bottom is always the owner of the stripe underneath, and the
stack has to turn over in place at every seam: the rider steps down into its own liquid and the old
carrier jumps onto its head. Two fords, two pairs of liquids, and the liquids deal out the partners.

## The intended solution

Two storeys. Upstairs is the **upper ford**, x6–30, five stripes of five tiles: lava, water, lava,
water, lava. Downstairs is the **lower ford**, x9–33, under a roof three tiles high: mud, mist, mud,
mist, mud. All four homes are on the left; Fire and Water start upstairs, Earth and Air downstairs
behind a gate (`lowgate`).

1. **Fire and Water cross out.** Water climbs onto Fire's head on the bank. Fire wades the first lava
   stripe and stops on its last tile. Water steps forward off his head into the water stripe, and Fire
   jumps onto hers; she wades her stripe and stops on its last tile; Fire steps down into the next
   lava, Water jumps on; and so on: four swaps, one at every seam. (Fire's gem hangs over the first
   water stripe and Water's over the second lava stripe, at rider height: each takes its gem while
   being carried over the other's liquid.)
2. **Into the pit.** Past the last lava stripe there is one tile of bank and then a pit five tiles
   deep. Both drop in. Fire (or Water) throws the **lever**, which opens the lower gate for good
   (`latch`). There is no way out of the pit but the **lift** in its corner, and it only rises while
   the heavy plate on the far bank downstairs is held. Both of them stand on the lift and wait.
3. **Earth and Air cross out**, the same way: Air on Earth's head over mud, Earth on Air's head over
   mist (Earth's gem is over the first mist stripe, Air's over the second mud stripe), four swaps.
4. **Earth stands on the heavy plate.** The lift brings Fire and Water up to the rim.
5. **Both pairs cross back.** Fire carries Water off the lift over the last lava stripe, and they
   leapfrog home the other way. Once both are off the lift, Earth leaves the plate, Air climbs onto
   it on the far bank, and they leapfrog home too. Everyone walks into their door.

The recorded solution takes 37.7 s; par is 90 s.

## Why each player is necessary

- **Fire** is the only one who can stand in lava: Water cannot cross a single lava stripe without
  riding him, and a stripe is five tiles against her three-tile jump.
- **Water** is the only one who can stand in water: the same, the other way round.
- **Earth** is the only one who can stand in mud, and the only heavy body: the plate that brings the
  lift up reads mass 2 or more, and there is no crate or boulder anywhere. Without Earth, Fire and
  Water stay in the pit.
- **Air** is the only one who can stand in mist; Earth jumps two tiles, a mist stripe is five.
- Fire and Water are also the only ones who can reach the lever that lets Earth and Air out at all.

`check` confirms the level cannot be finished while any one of them waits in their door.

## The insight

On the bank the obvious picture is "someone carries someone", and the obvious carrier stays the
carrier. The ford says otherwise at the first seam: the carrier is standing in a liquid the rider
cannot touch, the rider is above a liquid the carrier cannot touch, and nobody can stand on the
line between. The only move is to turn the stack over: the one on top gets down **forward**, into
their own stripe, and the one at the bottom climbs up from where they stand. Then the next seam
turns it back. Once a pair has seen it they do it eight times, and the level is about doing it
cleanly together.

The two pairs are interlocked by the pit: the lever that lets Earth and Air out at all is at the
bottom of a pit Fire and Water cannot climb out of, so they have to strand themselves to free the
others, and only the pair they freed can bring them back, by sending Earth all the way across the
lower ford to the plate. Neither pair can finish without the other having crossed out first.

## Likely failures and how players recover

- **Jumping onto the partner's head and overshooting** lands in the other liquid: a death. A jump
  that falls short lands back on your own stripe and costs nothing; try again. The jump is from the
  tile next to your partner, about one tile across and one body up, the most forgiving of jumps,
  which is the motor challenge of the level: sixteen of them, all the same, all repeatable.
- **Stepping off the head backwards** (into the carrier's liquid) is a death. Checkpoints stand on
  both start banks, in the pit and on the far bank downstairs, so a death costs a stripe or two of
  walking, never the level.
- **Waiting in the wrong place.** Nobody can wait on a seam; the carrier has to stop on the last tile
  of its own stripe. A carrier who walks one tile too far dies; one who stops short just has to step on.
- **Pulling the lever late**: Earth and Air simply wait at their gate. The lever latches, so pulling
  it twice does not shut anybody in.
- **Earth leaving the plate too early** drops the lift back into the pit with whoever is still on
  it. Earth steps back on; the lift comes up again.
- **Only one of Fire and Water on the lift**: the one who rode up can do nothing alone on the rim;
  Earth lets the lift down and brings it up again.

## Shortcuts that were closed

- **Jumping a stripe alone.** Every stripe is five tiles wide; Fire and Water clear three, Earth two.
  Script *Water jumps a lava stripe on her own*: she dies in the lava.
- **Air hopping the mud.** Air's open-ground glide is ten tiles, so the lower ford has a roof three
  tiles above it: measured, Air then covers about 4.25 tiles from take-off to landing alone (it would
  need 5.6 to clear a mud stripe) and 3.3 with Earth on its head. Script *Air hops a mud stripe on its
  own*: Air dies in the mud. The same roof is what stops Air ferrying Earth over the mud by air.
- **Stacking out of the pit.** The pit is five tiles deep; a jump off a partner's head reaches about
  3.7. Script *Fire and Water stack up out of the pit without the lift*: Water jumps off Fire's head at
  the wall and falls back.
- **Holding the plate without Earth.** It is heavy, and nobody else is heavy; a stack is not heavy.
  Nothing in the level can be carried onto it.
- **Crossing the other pair's ford.** Each ford's liquids belong to one pair only, and the storeys
  are sealed from each other except through the lever and the plate.

## Kinship with the campaign

The nearest relative is this repo's 2-player **Ford**, where whoever stands in their own liquid is
always the one underneath and the liquid under a shelf decides who can be lifted onto it. There the
stack is built once to climb; here it is turned over at every seam of a striped crossing, so the
liquids decide not who is lifted but who carries, and the answer changes every five tiles. The
nearest campaign level is **Quorum** (four players, each pulling their weight for the others); the
hand-off between the two halves of the party here is just a lever and a plate, and the puzzle is the
crossing itself.

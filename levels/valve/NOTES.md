# Valve (`valve`) — Water + Air

**Introduces:** a draught that stills only for whatever sits in the well at its foot, so the only way down it is onto somebody's head.

A one-wide breeze (0.9) fills a drop shaft from the gallery down through the lower hall. Its foot is
a one-tile well of Water's own water, and a plate in the well's mouth is wired, inverted, to the
breeze: the wind there is still exactly while something sits in the well. Alone, Air is always blown
back up the shaft and Water always falls down it into the well; Water goes up only riding on Air's
head (a light rider rises with Air in a breeze). A second, plain breeze at the west end always blows.
The sign says it: *Whatever sits in the well stills the wind.*

## The intended solution

1. Air starts in the gallery, Water in the lower hall. Air cannot come down: the shaft blows her
   back up. Water walks into the well and sits; the wind stills.
2. Air walks out over the shaft's mouth and falls twelve tiles onto Water's head, then hops off west.
3. Water climbs out (the wind blows again: Air must keep out of the shaft now) and onto Air's head.
4. Air carries her west to the plain up-wind and up it (Air's gem hangs in that shaft). In the
   gallery Water jumps off Air's head for her gem, one row higher than she can jump from the floor.
5. Water hops over the shaft's mouth and puts out the flames that shut the crate in, and goes back
   west.
6. Air flies over the mouth (the wind lifts her across), over the crate, and pushes it west into the
   shaft. It falls through the wind into the well and stays there: the wind in the shaft is dead for
   good.
7. Air walks into the mouth, falls onto the crate, hops off east and walks to her door beyond the
   well. Water walks home in the gallery.

Solved in 26.0 s; par 55 s.

## Why each player is needed

- **Water** is the only body that can sit in the well: it is her water, and anybody else dies in it.
  Without a sitter Air can never come down. She is also the only one who can put out the flames
  around the crate, and the crate is the only other sitter.
- **Air** is the only body the breeze lifts, so she is Water's only way upstairs; the gallery is a
  storey above anything Water can jump. Without Air, Water never leaves the hall.
- `check` confirms it both ways: the level cannot be finished while either player waits at home.

## The insight

The well's sitter is a seat, and the crate is the only other thing that fits it. Air has to be let
down *first* (by Water) just so that she can carry Water up; and then the wind everyone has been
riding has to be killed on purpose, with the one crate, from above, so that Air can come down while
Water stays up. The crate can reach the well only by falling down the very shaft it stills.

Two plausible wrong plans, both recoverable:
- **Water lets Air down again at the end.** Everybody's first idea, since it worked the first time.
  Then Water is in the well and her door is upstairs; climbing out means riding Air up again, and Air
  is upstairs again. The loop shows that a second sitter is needed.
- **Air drops the crate in at the start**, to bring herself down without Water. The flames are in the
  way, and only Water puts them out, so the crate waits until Water is upstairs; had it gone in first,
  Water could never have ridden the wind.

## Likely failures and how players recover

Nothing here kills by accident: the only liquid is the well, and the wind over it stops only when
something is already in it, so Air is never above an empty well without wind. Every mistake costs a
trip, never the level; `recovery.mjs` plays each one and wins:

1. **Water climbs out of the well while Air is still falling:** the wind comes back and blows Air up
   again. Water sits again.
2. **Air walks back into the wind before Water is on her head:** she is blown upstairs alone. Water
   sits again and Air comes down again.
3. **Water, upstairs, walks into the shaft's mouth before the crate is in:** she falls into the well,
   which stills the wind; Air comes down onto her and carries her up the plain wind again.
4. **Water sits in the well while Air pushes the crate in:** it lands on her head and she wears it.
   The one-tile nook at the east end of the hall scrapes it off; she pushes it west into the well from
   below, Air comes down the dead shaft, carries her up the plain wind and comes down again. (If she
   walks into the well still wearing it, it catches on the well's lip and can be pushed in from the
   west.)
5. **After the crate is in, Water falls down the dead shaft:** the plain up-wind at the west end is
   why it is there; Air carries her up it and comes down the dead shaft again.

A crate pushed into the shaft while Air hovers in it falls past her (she hovers above the gallery's
floor): measured at every timing, nobody dies.

## Shortcuts that were closed

- **Air comes down without a sitter:** the wind blows her back up every time. Scripted as a
  shortcut; it fails with Air never reaching the hall.
- **Water sits for Air's last descent instead of the crate:** then Water cannot get back up to her
  door. Scripted; it fails with Water never reaching the gallery.
- **Air drops the crate before Water is upstairs:** the flames reach the gallery's roof and only Water
  can put them out. Scripted; it fails at the flames.
- **Jumping the gallery from the hall, or off a head:** the gallery floor is seven rows of rock above
  the hall's roof; nothing reaches it but the two winds.
- **A crate or a stack as a step:** the crate can only ever leave the gallery down the shaft, into the
  well. No gate, so `check` lists no gate a head can hold.
- **The plain up-wind** never stills, so it is never a way down for Air, and it only ever lifts Water
  on Air's head.

## The length

26 s, under the 30 s mark. Two further phases were tried and dropped because they were not real
puzzle:
- **A hoist that brings the crate up from the hall only while the well is sat in.** It delivered the
  crate by itself during the first sit, which is needed anyway, so it added no decision; and its pit,
  open to the hall, let somebody stand under a descending hoist (which never crushes, so it jams for
  good), while sealing the pit took away Water's way back up after the crate.
- **A third storey with a second well-shaft.** With one crate, one of the two final descents still
  has to be sat by Water, which puts her below at the end: the second shaft only repeated phase 1.

## Kinship with the campaign

Nearest: **Lend a Hand** (`t03`), where whoever stays below needs a ride, and **Crosswind** (`l14`),
where Air carries a passenger. Here the ride is a wind that carries Air one way only, and the puzzle
is the way *down*: Air can only be let down by somebody sitting below, so the one who must end up
above has to be replaced in her seat by the crate, dropped down the shaft it stills. In this repo,
**Standing Water** also lets a float stand in for Water in her own water; there the seat holds a lift
bridge and the crate is carried across it, here the seat stills a wind that only Air rides, and the
crate reaches the seat by falling down that wind.

## Neighbours at this player count

`novelty.mjs` passes this level as invented and flags cores that share words. **Wind Cap** is the
real neighbour, since its wind also stills to let Air down. But there the stiller stands on a shelf at
the *top*, the plate also caps the ride, and the passenger is Earth. Here the stiller sits at the
*foot*, in a seat only Water or a float can take, Air lands on whoever stills it, and the stand-in
arrives by falling down the wind it kills. **Change of Hats** and **Top Hat** are about a crate *worn*
in a wind; here the crate is never worn in the solution (wearing it is one of the mistakes, and the
nook undoes it). **Crossed Lids** and **Stopwatch** share only the word "well", and **Hatted Scale**
the idea of a stand-in taking a seat on a scale, a different machine.

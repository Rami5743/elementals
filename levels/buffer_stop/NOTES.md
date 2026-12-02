# Buffer Stop

**Introduces:** a stone on a reversing belt in a one-tile tunnel parks one body short of whoever
stands at the end of the line, and only that parked position is a key; so to be the key you must
first have the stone driven away from where it is wanted, and at a dead end the key is then shut in.

Fire + Water. Motor challenge off: no jump wider than a hop down a manhole, no window to run, every
machine waits for as long as anybody likes.

## The layout

- **The tunnel**, along the bottom: one tile high, a belt along its whole floor in `reverse` mode
  (it always runs: east while the belt's signal is off, west while it is on), and a boulder on it.
  The stone starts at the east wall. Two manholes lead up into Water's hall: one in the middle
  (column 18), one right at the west end (column 3). The **east end is a dead end**.
- **Two pairs of heavy plates**, on the last two cells at each end of the tunnel. Each pair drives a
  **hatch**: a one-tile lift in a loft floor that slides sideways, 0.4 px a tick, only while both
  plates of its pair are held (`required: 2`). East pair: hatch A, in the floor of Fire's first
  loft. West pair: hatch B, in the floor of Fire's second loft, over Fire's home.
- **Fire's lofts**, sealed above the hall: loft 1 (spawn, lever 1), hatch A down into loft 2
  (lever 2, Fire's gem), hatch B down into Fire's home. Both levers drive the same belt.
- **Water's hall**: the two manholes and Water's home beside the west one. Water's gem is in the
  tunnel.

## The intended solution

1. Fire throws lever 1: the belt runs west and takes the stone to the west wall. (Backwards: the
   stone was already at the east end, which is where it is wanted. But nobody can get *behind* it
   there.)
2. Water drops down the middle manhole once the stone has gone by, and walks east to the east wall
   (her gem is on the way).
3. Fire throws lever 1 back. The stone comes east and stops against Water, one body short of the
   wall, straddling both east plates. Hatch A slides open. Water is now shut in: stone on one side,
   rock on the other, a one-tile roof over both.
4. Fire drops through hatch A into loft 2, takes his gem and throws lever 2: the belt runs west
   again, the stone leaves Water, hatch A shuts behind Fire, and Water climbs out of the middle
   manhole.
5. Fire throws lever 2 back: the stone goes east, clear of the west end.
6. Water drops down the west manhole to the west wall.
7. Fire throws lever 2 again: the stone comes west and parks against Water on both west plates.
   Hatch B slides open and Fire drops home.
8. Water, who is under the west manhole, climbs straight out into her own door beside it.

48 seconds recorded, par 150. Six belt runs of up to 31 tiles at 2 px a tick are most of it.

## Why each player is needed

- **Fire** is the only one in the lofts, so the only one who can work the belt; and both hatches
  are in his floors.
- **Water** is the only one in the tunnel's hall, so the only possible buffer stop. The plates are
  heavy, and the only heavy thing in the level is the stone, so nothing but the stone parked against
  a body holds both plates of a pair.
- Neither can reach the other's half of the level at any point: it is a level of pure relay.

## The insight

The stone always goes all the way to the end unless somebody is standing there, and the plates
only notice it when it stops short. So the key to each hatch is Water standing at the end of the
line, and to get there she needs the stone sent the *other* way first. The east end costs her her
freedom: once the stone is parked against her she cannot get out until Fire drives it away again,
which he can only do from the loft the parked stone has just let him into.

The order is forced but not written on the wall: hatch B, the one over Fire's home, is opened from
the end of the tunnel nearest Water's home and has its own manhole, so the natural first move is to
do the west end. That opens hatch B under a loft Fire is not in yet.

## Likely failures and how players recover

- **Water buffers the west end first.** Hatch B opens under the empty loft 2. Nothing is lost: she
  climbs out of the west manhole (she is standing under it), and the east end is still there.
- **Fire throws lever 1 with Water in the tunnel on the wrong side of the stone.** The stone stops
  against her somewhere in the middle, where there are no plates. Fire throws it back; she walks
  round.
- **Water drops into a manhole while the stone is under it.** She lands on the stone in the
  manhole's column and jumps straight back out.
- **Fire throws lever 2 before Water is out of the tunnel, or leaves lever 2 in either position.**
  Lever 1 is necessarily off when he leaves loft 1 (that is what parks the stone on Water to open
  hatch A), so from then on lever 2 alone decides the belt's direction and Fire can always reverse
  it. There is no state from which the stone cannot be sent to either end again.
- **Fire drops home before Water has climbed out at the west.** She is standing under the west
  manhole and climbs out whenever she likes; the stone parked against her does not stop that.

## Shortcuts that were closed

- **Catch the hatch as the bare stone goes past.** On its way to a wall the stone crosses its pair of
  plates and holds both for about 13 ticks; the hatches slide 0.4 px a tick, so a transit opens one
  about 5 px and it closes again. Script: *Fire drops through hatch A as the bare stone passes the
  east plates* (three passes, Water never in the tunnel) and *Fire drops through hatch B as the bare
  stone passes the west plates* (honest east phase, then three passes with Water at home). Both fail:
  Fire is still standing on the hatch.
- **Park the stone on the plates by hand.** The belt is in `reverse` mode, so it never stops; the
  stone can only come to rest at a wall or against a body. Jittering the lever to keep the stone
  straddling the pair would hold the hatch open, but each lever is thirteen or more tiles from its
  hatch (over 130 ticks' run for Fire), and an open hatch is too narrow to drop through again about
  25 ticks after the jittering stops.
- **Water stands on the plates herself.** They are heavy; Water weighs 1.
- **Somebody gets past the stone in the tunnel.** One-tile roof: nobody jumps there, and a stone in
  a one-tile corridor is an absolute barrier.
- **Fire reaches the tunnel, or Water the lofts.** Sealed: there is no connection at all between the
  two halves except the stone and the plates.

## Kinship with the campaign and this repo

Nearest in feel at two players is **Porter** (`stone-held-from-below`): there too a body stops a
stone and a heavy plate just short of the body is a key the bare stone cannot hold. The differences
are the core here: this stone is driven by a reversing belt and comes back as often as Fire likes,
in both directions, so the puzzle is about getting *behind* it (driving it away from the end that
matters) and about the buffer being shut in at a dead end; Porter is a one-way roll downhill.
Novelty also flags **Wind Cap** for the words "whoever stands": its core is a plate in a draught,
nothing like this. **Furnace Line** in the campaign and **Conveyor** here move cargo by belt, but
there the belt delivers it somewhere; here the belt always delivers it to the same two walls
and the player decides where it stops by standing in the way.

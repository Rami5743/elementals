# Ice Lid

**Introduces:** a lift that stops under ice. Loaded, it waits for good the moment the top of its
load meets an ice block in its shaft; empty, it runs straight through. Fire, who never rides it,
melts the blocks from pockets beside the shaft, and each melt lets the rider up one notch.

Fire + Air. Motor challenge off: no timing, no jump wider than two tiles, every gate that matters
stays open for as long as the rider waits.

## The intended solution

1. **Air rides the lift** (a loop lift from her room to the loft). It stops for good under the low
   ice block. The plate hung at that height (`seat1`) is held while she waits there, and opens the
   gate of Fire's cell.
2. **Fire leaves his cell**, climbs the gratings of the west well into the west chamber, and walks
   into the pocket beside the low block. He leans on it and it melts (a third of a second).
3. **Air goes up one notch**, to wait under the high block on `seat2`. `seat1` is let go, so the
   cell gate shuts behind Fire; `seat2` opens gate 2 on his way west.
4. **Fire goes the long way round**: west through gate 2, up the west well into the loft, across
   it, and down the gratings of the east well into the east chamber (his gem is in its corner).
5. **Fire melts the high block** from the east pocket beside it.
6. **Air rides on up to the loft.** Fire climbs the east gratings back to the loft (or drops down
   the shaft onto her head as she passes, or rides the lift when it comes round), and both go home.

About 34 s. Par is 70 s (twice the solution, rounded up).

## Why each player is needed

- **Air** is the only load the lift will carry: Fire starts locked in his cell, and the only thing
  that opens it is something waiting under the low block. Once she is up there she cannot get
  off: the shaft is one tile wide and the ice is on her head, so she holds each seat for exactly as
  long as Fire needs it.
- **Fire** is the only one who melts ice, and he never rides the lift (if he were on it, he would
  drill straight through every block on the way up, which is exactly what the level stops him
  doing). He reaches each block only by the road the rider's current notch opens.

## The insight

The lift is not broken when it stops: the stop is the machine. A loaded lift waits under ice for
as long as it is loaded, and the plate it waits on is the key to the other player's next door.
So the obvious first thought (Air gets off and goes to help) is wrong; she has to stay where she
is, stuck, while Fire walks round to melt the ice over her head. And the melt that moves her up is
the same thing that shuts the door behind him.

## Likely failures and how players recover

- **Air waits in her room for Fire to come out.** Nothing opens his cell until she rides. Cost: time.
- **Air misses the lift** (it leaves at once and loops). She waits for it to come round. If she
  steps into the empty station she lands in a pit two tiles deep, which the lift never touches;
  she jumps out when it has gone up again.
- **Fire tries to step onto Air's head** when the low block goes, to drill the rest of the way up.
  Her head is level with the pocket floor at that instant, but the lift leaves at once and a lip of
  two pixels stops a walk: he is left standing on the grating across the shaft at the pocket's
  floor, walks back and goes round. (Scripted as two shortcuts, below.)
- **Fire presses Down on that grating** and falls down the shaft: he lands at the bottom, beside
  Air's room, walks back through the crawl to his corridor and climbs again. The lift is up with
  Air, so there is nothing to ride; nothing is lost.
- **Air rides back down at the end** without stepping off in the loft: the lift sets her down on
  the grating at the low pocket's floor, and the next lift up picks her up again.

## Shortcuts that were closed

- **Fire rides the lift and drills every block.** He can only reach the lift once Air is on it,
  and from then until the end it is waiting under ice with her aboard; the only time it is free
  again is after the high block is gone.
- **Fire steps aboard on Air's head** as she leaves the low notch (with Air in the middle of the
  lift, and hugging its west edge so that her head is as close to the pocket as it can be):
  scripted, both fail; the lift is gone before he gets onto her.
- **Fire melts the high block from the low pocket.** It is diagonal to him and he cannot jump in a
  pocket one tile high: no touch. (The first shortcut keeps pushing and hopping there for 2000
  ticks: the high block stays.)
- **Air steps off at a notch.** Both notches are walled on both sides: at the low notch she is in
  row 13 and at the high notch in row 9, where the shaft has rock either side. (The first draft
  had the blocks stacked; the rider then filled the pocket's mouth but could step off into it and
  strand herself on Fire's side behind two shut gates. The blocks were moved apart.)
- **Gates held open (the two `?` notes).** The cell gate and gate 2 are on Fire's road alone, and
  each opens only after the thing it waits for has happened: holding either one open with a head
  lets nobody past who needed it. Air can walk round to Fire's side through the crawl at the
  bottom, but only before she rides, and then both gates are shut; she has no use for them.
- **Fire drops from the loft onto the high block** (through the grating of the lift's top stop):
  he can, once he is in the loft, which is after gate 2. He stands on the block, it melts, and he
  rides up on Air's head. That is just another way to do step 5.

## Kinship with the campaign

The nearest campaign levels are the lift ones (Catch the Lift, Brake, Weighbridge) and the
seat-plate ones in this repo (Sent Up, where a lift goes down only while its seat in the lava is
held). What is new here is that ice in a lift shaft is a stop that only a load obeys: nobody
operates the lift at all, it runs on its own, and the only control is Fire's touch on the ice
over his partner's head. `novelty.mjs` notes that the core tag shares words ("under", "fire",
"block") with four others; it shares no mechanism with them.

The idea I tried first was an ice lid with side shelves, where the crate had to be sent up after
Fire: it failed because a crate pushed into an empty lift station jams a lift for good (measured).

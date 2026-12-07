# Sent Up

**Introduces:** the one who sits on the lift's seat has to get up again, so that the lift carries his relief up to him.

Fire + Water, motor off (nothing has to be timed). Solution 33.3 s, par 70 s.

## The intended solution

The lift rests at the top of its shaft and goes down **only while its seat is held**. The seat is a
plate over a one-tile pocket of lava beside the top of the shaft, so only Fire (standing in his own
lava) or the crate (floating on it) can hold it. Fire starts in the loft and his door is in the hall
below. Water starts in the hall and her door is in the loft. The crate is in the loft, in a bay
beyond Water's pool.

1. Fire takes his gem on the bank and sits in the lava: the lift comes down.
2. Water steps down onto it in the well at the bottom of the shaft.
3. **Fire gets up again** and waits on the ledge by the shaft. With the seat empty, the lift goes
   back up with Water on it.
4. Water hops over Fire and the seat and crosses her pool (her gem hangs over it). She climbs over
   the crate and the little stop at the mouth of the bay, down onto the plate that lowers the stop.
   Then she pushes the crate back over the pool and into the lava pocket. The crate floats on the
   lava and holds the seat, so the lift goes down and stays down.
5. Fire walks off the ledge into the open shaft, lands on the lift at the bottom, hops up the step
   into the hall and goes to his door. Water hops the stop back into the bay, to her door.

## Why each player is needed

- **Fire** is the only player who can sit on the seat (it is in lava). Without him the lift never
  comes down for Water, who has no other way up.
- **Water** is the only player who can reach the crate (it is beyond her pool, eight tiles of
  water) and bring it back over the water. Without the crate on the seat, Fire can never get
  down: the lift goes down only while he sits on its seat, so it never goes down with him on it.
- Each door is on the other's floor, so neither can finish while the other waits at home
  (`check`'s co-op tests confirm both).

## The insight

Fire's only power is to sit, and sitting is what keeps Water down. To send her up he has to give
the seat up again, and the person he sends up is the one who brings his stand-in. Once the crate
is on the seat the lift is held at the bottom for good, and that is exactly what Fire needs: an
open shaft with the lift waiting at its foot.

## Likely failures and how players recover

- **Fire sits and waits for the lift to bring Water up.** It never does: it goes down only while
  he sits, and comes up only when he gets up. Getting up is the step that feels wrong.
- **Fire tries to ride down.** The lift leaves the moment he is in the seat; when he steps out of
  the seat to follow it, it comes back up. If he jumps into the shaft after it, he lands on the
  rising lift and rides back up to the loft (a shortcut script proves he cannot get out at the
  hall on the way).
- **Water tries to stand in for Fire on the seat.** It is lava: she dies (restart, a few seconds
  lost; it is plainly lava).
- **Water walks into the crate from the pool and pushes it into the bay.** It does not move: the
  stop at the mouth of the bay is up whenever nobody stands on the plate behind it. She can only
  ever be behind the crate there, never push it into the corner (shortcut script).
- **The crate pushed past the seat.** It slides onto the lift or falls onto it (the platform is
  always below the top of the shaft). On the far side of the shaft is a second one-tile stop
  with its plate in a one-tile alcove behind it, so the crate can never be pushed off the lift
  that way: whoever stands on the plate to open the stop is standing where the crate would go.
  Anyone can hop into the alcove, step back under the stop (it rests on their head) and push the
  crate back off the lift towards the seat. At the bottom, the well is a step below the hall, so a
  crate on the lift can never be pushed off downstairs either. A crate on the lift comes back up
  as soon as the seat is empty.
- **Water jumps down the shaft after Fire, with the crate on the seat.** Both are then in the
  hall, the lift is held down and Water's door is upstairs. Fire walks from the lift through a
  one-tile lava tunnel at the foot of the well to the foot of an updraft. The tunnel is lava, so
  only Fire can use it. He rides the updraft up through the one-way cap beside the seat and pushes
  the crate off the seat. Then he sits to call the lift for Water, gets up to send her up, and she
  puts the crate back. `levels/sent_up/recovery.mjs` plays exactly this and wins
  (`node levels/sent_up/recovery.mjs`).

## Shortcuts that were closed

Five are scripted in `solution.mjs` and fail in `check`, each for the reason given:

- **Fire jumps down the shaft after the lift** as it comes back up for Water. The seat is four
  tiles from the shaft and the lift climbs 1 px a tick, so by the time he lands on it the hall's
  doorway is below his feet and rock is level with his head: he rides back up to the loft.
- **Water holds the seat** so that Fire can ride: she dies in the lava.
- **Water rides Fire's updraft** instead of the lift: its foot is reached only through the
  one-tile lava tunnel, and the hall is two tiles high, so she can neither walk nor jump into it
  (she dies in the tunnel). The updraft blows always (strength 2) and only ever lifts, so nobody
  can go down it: it is a way up for Fire alone. Fire is only ever downstairs after the crate is
  on the seat, and then the only use of the updraft is the recovery above. Pressing Down on its
  cap just drops you into the updraft, which lifts you straight back.
- **Fire drops through the cap of his updraft** (Down on the one-way tile): the updraft lifts him
  straight back, and he stays in the loft.
- **Water pushes the crate into the corner of the bay**: the stop holds it.

### The warnings and the ? note

`check` warns that both one-tile stops can be jumped. That is intended: they are crate stops, not
barriers. Players hop them; the crate cannot be pushed over a tile. It also notes that stop2 can
be held open with a head. Holding it open skips nothing: it only matters to the crate, and the
body under the stop is standing exactly where the crate would have to go to pass it.

The seat is a plate over a lava tile, not over a one-way ledge: nobody can press it from below,
and the lava under it stands on rock. Both stop plates lie on rock.

## Kinship with the campaign

The nearest campaign level is *Catch the Lift* (the button is far from the lift and the lift does
not wait). There, one player sends the lift for the other and the sender is stranded. Here, the
sender can never ride at all, and being stranded upstairs is his partner's goal, not a cost. The
puzzle is that he must give his post up halfway, to send up the partner who will replace him. In
this repo, `machine-strands-operator` levels strand the operator for good. Here the operator has
to stand up mid-way, and the object that replaces him never moves after that.

The novelty check flags Ford's core ("freeze your own pool so the partner can stand in it and lift
you") as close on wording only (both mention a partner standing). In Ford the partner stands in a
frozen pool to give a lift; here nobody gives anybody a lift. The keeper gets up so that the lift
can carry his partner up.

## What was tried first

The first draft had both doors downstairs and the crate downstairs, sent up by Water as Fire's
proxy. The lift rests at the top, so a crate pushed into the empty shaft from below lands where
the platform will come down, and a lift never crushes: the crate was pinned under it for good
(measured: a lift coming down onto a crate on a one-way foot even pushes it through the ledge).
That restart trap could not be fixed without a sensor for the lift's position (plates do not
sense platforms, measured). Turning the level round so that the crate never goes downstairs
removed that trap altogether.

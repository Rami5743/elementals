# Sent Up

**Introduces:** the one who sits on the lift's seat has to get up again, so that the lift carries his relief up to him.

Fire + Water, motor off (nothing has to be timed). Solution 32.4 s, par 65 s.

## The intended solution

The lift rests at the top of its shaft and goes down **only while its seat is held**. The seat is a
plate over a one-tile pocket of lava beside the top of the shaft, so only Fire (standing in his own
lava) or the crate (floating on it) can hold it. Fire starts in the loft and his door is in the hall
below; Water starts in the hall and her door is in the loft; the crate is in the loft, beyond
Water's pool.

1. Fire walks to the seat (taking his gem on the way) and sits in the lava: the lift comes down.
2. Water steps down onto it in the well at the bottom of the shaft.
3. **Fire gets up again.** Off the seat, the lift goes back up, with Water on it.
4. Water jumps the seat, crosses her pool (her gem hangs over it), jumps over the crate and
   pushes it back over the pool and into the lava pocket. The crate floats on the lava and holds
   the seat, so the lift goes down and stays down.
5. Fire walks off the landing into the open shaft and drops onto the lift at the bottom, hops up
   the step into the hall and goes to his door. Water walks back over her pool to hers.

## Why each player is needed

- **Fire** is the only player who can sit on the seat (it is in lava). Without him the lift never
  comes down for Water, who has no other way up.
- **Water** is the only player who can reach the crate (it is beyond her pool, five times wider
  than any jump) and bring it back over the water. Without the crate on the seat, Fire can never
  get down: the lift only goes down while he is sitting on its seat, so it never goes down with
  him on it.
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
  rising lift and rides back up (a shortcut script proves he cannot get out at the hall on the
  way).
- **Water tries to stand in for Fire on the seat.** It is lava: she dies (restart, a few seconds
  lost; it is visibly lava).
- **Crate pushed past the seat into the shaft.** It slides onto the lift or falls onto it (the
  platform is always below the top of the shaft) and can be pushed back off at the top. The bottom
  of the shaft is a well one step below the hall, so a crate on the lift can never be pushed off
  downstairs.
- **Water jumps down the shaft after Fire, with the crate on the seat.** Both are then in the hall
  and the lift is held down. Fire walks through the lava tunnel at the end of the hall to the
  foot of the updraft, rides it back up to the loft (it comes up through a one-way cap), pushes
  the crate off the seat, sits to call the lift for Water, gets up to send her up, and she puts the
  crate back. `levels/sent_up/recovery.mjs` plays exactly this and wins
  (`node levels/sent_up/recovery.mjs`).

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **Fire jumps down the shaft after the lift** as it comes back up for Water. The landing is four
  tiles from the shaft and the lift climbs 1.2 px a tick, so by the time he lands on it the hall's
  doorway is below his feet and rock is level with his head: he rides back up to the loft.
- **Water holds the seat** so that Fire can ride: she dies in the lava.
- **Water rides Fire's updraft** instead of waiting for the lift: its foot is reached only through
  a one-tile tunnel floored with lava, and the hall is two tiles high, so she can neither walk nor
  jump into it (she dies in the tunnel). The updraft blows always (strength 2) and only ever lifts:
  nobody can go down it, so it is a way up for Fire alone, and Fire is only ever downstairs after
  the crate is on the seat. It exists for the recovery above.

No ? notes: the level has no doors, so nothing can be held open with a head.

The seat is a plate over a lava tile, not over a one-way ledge: nobody can press it from below,
and the lava under it stands on rock.

## Kinship with the campaign

The nearest campaign level is *Catch the Lift* (the button is far from the lift and the lift does
not wait). There, one player sends the lift for the other and the sender is stranded. Here, the
sender can never ride at all, and being stranded upstairs is the goal. The puzzle is that the
partner he sends the lift to has to come up so that she can fetch his stand-in. In this repo,
`machine-strands-operator` levels strand the operator for good. Here the operator has to give up
his post halfway through, and the object that replaces him never moves after that.

The novelty check flags Ford's core ("freeze your own pool so the partner can stand in it and lift
you") as close on wording only (both mention a partner standing). In Ford the partner stands in a
frozen pool to give a lift; here nobody gives anybody a lift. The keeper gets up so that the lift
can carry his partner up.

## What was tried first

The first draft had both exits downstairs and the crate downstairs, sent up by Water as Fire's
proxy. The lift rests at the top, so any crate pushed into the empty shaft from below lands where
the platform will come down, and a lift never crushes: the crate was pinned under it for good, a
restart trap that could not be fixed without a sensor for the lift's position (plates do not
sense platforms, measured). Turning the level round so that the crate never goes downstairs
removed that trap altogether.

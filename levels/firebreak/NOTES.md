# Firebreak

**Introduces:** a block of flames across a lift shaft is a stop for everybody but Water. The loop lift
only ever stops at the top and the bottom, but its empty platform runs straight through the flames while a
loaded one cannot: going up, a rider stalls with their head under the flames and the lift waits beneath them
until they step off sideways; coming down, a rider is set on top of the flames while the platform goes on
without them (measured, see the probe in the design notes). So the flames give the shaft its only two middle
landings, the **cellar** under them (reachable only from below) and the **loft** on them (reachable only
from above). Water puts the flames out the moment the lift carries her into them, so the one player who can
clear the shaft is the one whose ride takes away the stops the other two still need: she has to ride last.

Fire + Water + Earth. Motor challenge off: there are no liquids, nothing to push, no jump wider than a hop,
and nothing is timed. The lift loops for ever (speed 4, a 75-tick pause at each end), so every ride comes
round again; missing one costs a few seconds.

## The intended solution

Fire and Water start in the top hall, Water shut in her cell. Earth starts shut in his cell in the bottom hall.
All three doors home are in the top hall, right of the shaft.

1. **Fire rides the lift down.** It cannot take him past the flames: he is set down on top of them and steps
   right into the loft (taking his gem in its far corner).
2. **Fire throws the loft lever.** Earth's cell opens, and the loft door shuts behind Fire.
3. **Earth walks out and rides the lift up.** The flames stop the platform under them; he steps left into the
   cellar (his gem is under its roof).
4. **Fire throws the lever back** once Earth is out: the loft door opens again (and Earth's empty cell shuts).
   He waits by the shaft until the platform is below the flames, steps back onto them, and the platform's next
   pass upward picks him up and carries him to the top hall. He walks home.
5. **Earth stands on the post** in the cellar, the heavy plate that opens Water's cell, and keeps it until she
   is out.
6. **Water rides the lift down.** She meets the flames and they go out; she rides on to the bottom (her gem is
   over the bottom hall).
7. **Earth leaves the post** (her cell shuts behind her) and drops down the cellar chute to the bottom hall.
8. **Earth rides up** — the shaft is clear now — and walks home; **Water rides up last** and walks home.

Recorded solution: 36.5 s. Par 75 s (twice the solution, rounded up to 5 s).

## Each player's role

- **Fire** is the only one who can reach the loft: it is a landing only from above, Earth starts below the
  flames, and Water would put them out under her own feet. The lever that frees Earth is there.
- **Earth** is the only one heavy enough for the post, and the only one who can reach the cellar: it is a
  landing only from below, and only Earth starts below the flames.
- **Water** is the only one who can clear the flames, which is what finally lets Earth, and
  then Water herself, ride all the way up.

## Why each player is needed

`check` confirms it: with any one player idling in their door from the start, the others cannot finish.
Without Fire nobody reaches the loft lever, so Earth never leaves his cell. Without Earth nobody holds the
post, so Water never leaves hers. Without Water the flames never go out, and Earth can never ride past them.

## The insight

The flames look like the obstacle and Water like the answer: *send Water up the shaft to clear it*. But the
flames are the only places the lift ever stops on the way, and the two keys the level needs are at those two
places. So the obstacle has to be **used** before it is cleared, from both sides — by Fire from above and by
Earth from below — and Water, who can end it at a touch, rides last. Her cell is the level saying so: it opens
only for the player the flames have stopped.

Two smaller turns follow from it:

- **The lever that lets Earth out shuts Fire in.** Fire has to undo his own help to get out of the loft, and
  only once Earth is through his door.
- **A rider waiting on the flames is picked up only from below.** If Fire steps back onto the flames after the
  platform has gone past upward, it comes back down and rests on his head (a lift never crushes); he steps
  aside, lets it pass below, and steps on again.

## Likely failures and how players recover

`recovery.mjs` plays each of these and wins from it with nobody dead (`node levels/firebreak/recovery.mjs`).

- **Earth steps off the post as soon as Water's door moves.** It shuts again with her inside. The flames still
  stand, so he drops down the chute, rides up again and is stopped at the cellar again. Costs one lap.
- **Fire throws the lever back before Earth is out.** Earth's door shuts again; Fire throws it once more.
- **Fire steps onto the flames with the platform above him.** It waits on his head; he steps back into the
  loft and tries again when it is below.
- **Somebody walks into the shaft at the bottom while the platform is away.** The pit under the bottom stop is
  two tiles deep, so the platform comes back over them without touching them; when it leaves they jump out.
- **Water walks into the shaft mouth at the top while the platform is away.** She falls, puts the flames out as
  she passes them and lands at the bottom: exactly what riding down would have done.

Nothing can be lost: there are no liquids, nothing to push, and the flames can only be put out by Water, who
cannot reach the shaft until both Fire and Earth have used them.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` fails if one finishes the level.

- **Water goes first to clear the flames.** Her cell is shut until Earth stands on the post, and the post is
  only reachable by being stopped by the flames from below. (*fails: Water cannot reach the shaft.*)
- **Earth climbs the cellar chute to the post instead of riding.** The cellar floor is six tiles above the bottom
  hall's floor, up a sheer one-wide chute; nobody jumps it, and nobody else is below the flames to stand on.
  (*fails: Earth never gets up the chute.*)
- **Getting past the flames any other way.** From the cellar the roof is a tile over Earth's head and the
  flames are over the stalled platform, so nobody can jump past them; from the loft the top hall is seven
  tiles up a one-wide shaft. Only Water passes the flames, and only by ending them.
- **Held gates.** `check` notes that Water's cell door can be held open on a head. That skips nothing: only
  Water is ever inside it, and the door's job is done once she is out. Earth's cell door and the loft door are
  likewise only ever between one player and the way out, so holding them saves nothing.
- **Fire's loft door.** It is shut exactly while the lever is on, so Fire cannot leave the lever on (keeping
  Earth's cell open) and still get out.

## Kinship with the campaign

The nearest campaign levels are **Thin Ice** (a bridge of flames Water must not touch, so she crosses as a
passenger) and **Gondola** (a lift and its switches, with who goes first and who goes last). Here the flames
are not a bridge to keep Water off but the lift's only middle stops, and the order comes from the stops, not
from switches that drive the lift: nobody operates the lift at all. Earlier repo levels **Sieve** and
**Split Shaft** build on a *door* across the shaft, which its keys shut again and again; flames can only be
used up, and only by the one player who would otherwise be the natural first rider.

## Length

36.5 s, over the 30 s mark, and every phase is a use of the flames' stops; the lift was sped up (speed 4,
pause 75) so that the time is riding, not waiting.

## Review checklist (references/review-checklist.md)

1. *A campaign level's idea?* No: see Kinship. No campaign level uses flames as a lift stop.
2. *One barrier per element?* No: the flames are the only element barrier, and they are the mechanism.
3. *Order not forced?* Fire first (only free player who can reach the loft), Earth second (freed by Fire,
   stopped by the flames), Water last (freed by Earth). Nobody can stand in for anybody, and there is nothing
   to ride beside.
4. *A rule nobody can see?* The first ride shows it: whoever rides into the flames stops there. The hints say
   it outright.
5. *A physics quirk is the whole level?* The quirk (flames stop a loaded lift) is the stop; the puzzle is who
   has to use which stop before Water ends them.
6. *Interchangeable roles?* No: Fire is the only one above the flames who will not end them, Earth the only
   heavy one below them, Water the only one who can end them.
7. *Bookkeeping?* One lever, one plate, two cell doors.
8. *Padding?* The walks are a few tiles each; the lift is fast and short-paused.
9. *A demanding ending with no retry?* The last rides come round every few seconds.
10. *A player without a gem?* One each: Fire in the loft, Earth in the cellar, Water over the bottom hall.
11. *A campaign name?* No (`tools/audit.mjs --fast`).
12. *A gate held open with a head?* Discussed above: it skips nothing.
13. *A rider goes where only the carrier should?* Nobody carries anybody; the lift is one tile wide.
14. *A plate on a one-way ledge?* There are no one-way ledges.
15. *Too long or abstract?* 36.5 s; one mechanism.
16. *Nothing to do but the solution?* The natural first plan, sending Water to clear the flames, is the wrong
    one and is visibly refused by her cell; the natural second, riding to the top, ends at the flames.
    The deeper second phases tried while building (a stone ridden up on Earth's head into the cellar, and a
    door that catches Water above the flames) each either let a mistake strand the level or made the flames
    unnecessary, so the level stays with one idea.

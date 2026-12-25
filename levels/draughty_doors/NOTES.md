# Draughty Doors

**Introduces:** a door you are carried to but cannot land in. Air's exit stands at the top of the
thermal that is her only way up to it, and the level is won only by feet on the ground, so she can
be home only once somebody below stops the wind, and whoever stops it is then downstairs with no
way up. That somebody is fetched by a lift that Air's own door holds DOWN: once home, Air has to
step out of her door to send it up. (New idea keys: `home-in-the-wind`,
`leave-home-to-send-the-lift`.)

Water + Air (a thin pair). Motor challenge off: nothing is timed, no gap is wider than one tile, and
every machine runs both ways. There is no liquid or sludge anywhere, so nobody can die. Solution
22.4 s, par 45 s.

## The map

- **The bay** (floor row 19), the start, three tiles high. Water spawns at x=9, Air at x=17.
  The **crate** starts at x=11. Two **fence belts** in the floor (x=6..7 running right, x=18..19
  running left, both at 2 px a tick, faster than anyone pushes a crate at 1.6) keep it between
  them: it can never be pushed into a corner nobody can get behind.
- **The wind plate** (x=14) lies under a **breeze** (0.9). The breeze blows Air off it and never
  moves Water or a crate. The sign over it says *Something on the breeze plate starts the
  thermal.*
- **The thermal** (1.54, x=24..25) rises from the bay to the roof, and over **Air's doorstep**,
  a ledge pocket at its top (x=22..23, row 5). Air's exit is at x=23 with **her door plate** under
  it. The thermal lifts Air with or without a rider; Water alone only floats in it, and sinks back.
  It blows only while something stands on the wind plate.
- **The loft** (floor row 8, x=26..32), reached only by the thermal and by the lift. From west to
  east: a one-tile **drop** to the bay at x=27, the **lift's** top stop at x=28, **Water's exit**
  at x=29, and a **pit two tiles deep** at x=30 under a second **breeze**, with the **hatch
  plate** at its bottom. Water's gem hangs under the roof at x=27 (row 3); Air's is at the top of
  the loft breeze (x=30, row 3). The sign says *Air's door calls the lift down.*
- **The lift** (x=28) runs from the loft (row 8) down to a notch in the bay floor (row 19). It is
  driven by Air's door plate: **down while someone stands in Air's door, up while nobody does.** A
  latching **hatch** across its shaft at row 9 lets the empty platform through but stops whatever
  rides it, until the hatch plate has been pressed once.

## The intended solution

1. Water pushes the crate onto the wind plate: **the thermal blows.**
2. Air waits beside the foot of the thermal, out of the wind. Water climbs onto her head, and Air
   steps into the wind. The pair rises to the roof. Air carries Water out over the loft, Water
   takes her gem from under the roof, and Air sets down past the pit.
3. Water steps off Air's head into the pit: **the hatch latches open.** She hops out and drops
   down the hole at x=27, back to the bay.
4. Air takes her gem at the top of the loft breeze, goes back into the thermal and hovers in the
   wind **over her own doorstep**. She cannot land: the crate keeps the wind on.
5. Water takes the crate off the wind plate: **the wind stops** and Air drops onto her doorstep and
   into her door. **The lift comes down.**
6. Water walks onto the lift. Air **steps out of her door** onto the spare tile beside it, and the
   lift carries Water up to the loft.
7. Water steps off into her exit, and Air steps back into hers.

## Why each player is needed

- **Air** is the only one the thermal lifts, so she is the only way up for either of them, and
  the only one whose door is up there in the wind. She carries Water up, waits in the wind over her
  own door, and works the lift for Water from that door.
- **Water** is the only one who keeps her feet in a breeze, so she is the only body (besides the
  crate) that can hold the wind plate, and the only one who can press the hatch plate in the loft
  breeze. The breeze blows Air off both plates (scripted: Air held over the hatch plate, pressing
  Down, never presses it; 156 jump-and-dive attempts into the pit, none reached the plate).

Swap them and nothing works: Water can't rise in the thermal, and Air can't stand on either plate.

## The insight

The wind is the only way up and the only thing keeping Air out of her door. Someone has to start
it, ride it, and then stop it from below, and **the one below can only be Water**, because Air is
the one who has to be up there when it stops. But Water also has a job upstairs (the hatch), so
she has to go up first **only to come straight back down**, and that first ride needs the crate to
hold the wind for her. Then the crate has to come off again (`twist-undo`). And the lift that
fetches Water comes down while Air is home, so **Air has to leave home to send it up.**

**Interlock:** taking the crate off is what lets Air land, and it also kills the only way up, so
everything upstairs must be done first, and Water's way back up is the lift, which only Air's door
can move.

**Wrong plans, each recoverable:**
1. *Water holds the wind plate herself and Air goes up alone* (the crate looks like a decoy). Air
   lands, the lift comes down for Water, and stops under the hatch with Water aboard. Air steps
   back into her door to bring it down, walks off her doorstep into the still shaft and falls to
   the bay, and they start again with the crate (recovery 1).
2. *Both ride up and Water goes home.* Air hovers over her door forever: there is nobody below to
   take the crate off. Water leaves her door and drops down the hole (recovery 2).
3. *Water takes the crate off while Air is still out in the loft.* The wind dies with Air nowhere
   near her doorstep. Air drops down the hole, Water puts the crate back, Air rides up alone and
   Water takes it off again (recovery 3).
4. *Air waits at home for the lift to bring Water.* It never leaves the bay until she steps out of
   her door (recovery 4).

## Length

Under 30 s: 22.4 s, every stretch of it a step. Further phases tried, and why they were not real
puzzle:
- The first draft was a deadlock of two winds: each door under a wind stilled only from the
  other door, with the crate as the third body that lets the first player in. It cannot pass
  `check`: the kit places each player in their door at tick 0 and requires them standing there
  (a door under a wind that blows at the start fails), and its necessity test teleports the idle
  player into their door, which is exactly the deadlock's key. Hence the wind here is one the
  players start, never one they still.
- A firewall plugging the lift, for Water to put out from the loft. Measured: a lift's empty
  platform passes straight through a firewall, and Water riding up puts it out with her head, so
  the first ride was not needed at all. The latching hatch with its plate in a breeze gives the
  same phase without the hole.
- Starting the crate in the loft, so it had to be brought down the hole before it could hold the
  wind. It added a push and a fall but no decision, and was not built.

## Likely failures and how players recover

Nothing in the level can be lost, and nobody can die. The crate lives between the fence belts and
always comes back off them (recovery 5: pushed into the right fence, it stops on the belt edge, is
handed back, and Water hops round it and pushes it back onto the plate from the right). Anyone
upstairs can always come down: Water and Air by the hole, Air down the still shaft. Anyone
downstairs can always go up again: put the crate back on the plate and ride. The lift follows
Air's door both ways, so a ride that went wrong is undone by Air stepping in or out again.
`recovery.mjs` plays five mistakes and wins every one of them in place, with nobody dead.

## Shortcuts that were closed

All four are scripts in `shortcuts` in solution.mjs, and `check` reports each failing for the
reason given:
- **Water holds the wind plate and Air goes alone** (no crate): the lift stops under the hatch with
  Water aboard (*water timed out waiting for the lift to carry her up*).
- **Air tries to hold the hatch plate**: the loft breeze lifts her out of the pit; the hatch stays
  shut (same reason). The plate is two tiles down a one-wide pit under the breeze because, on the
  floor, Air pressed it for one tick on her way into the breeze, and the hatch latches.
- **Both ride up and Water stays up**: Air never lands (*air timed out waiting for landing on her
  doorstep*).
- **Air stays home waiting for the lift**: the lift stays down (*water timed out waiting for the
  lift to reach the loft*).

Also checked by hand: Air cannot press her own door plate while the wind blows (she bobs with her
feet 36 px above it); Water cannot climb the thermal alone (she floats up 2.7 tiles and sinks
back); nobody can get up the drop or the lift shaft from the bay (no wind, ten tiles); a crate on
Air's head changes nothing (the thermal lifts Air wearing one, and the crate never lies on a
one-way ledge or falls anywhere). There are no gates for a head to hold: `check` raises no ?
notes.

## Review checklist

1. *A campaign level's idea?* No campaign level puts an exit in a draught, and none has a lift
   driven down by the lander's own door. Nearest: **Lend a Hand**; see Kinship.
2. *One barrier per element?* None at all. The necessity comes from the winds.
3. *Order not forced?* Each order question has a shortcut script or a recovery case: Water must
   ride up before the crate comes off, the crate must hold the wind for that ride, the hatch must
   be open before Water rides the lift, Air must be over her doorstep when the wind stops.
4. *Invisible rule?* Being lifted out of your door is visible the first time Air walks into it.
   The two plates are signed (the wind plate, Air's door calling the lift), and the hatch is a
   door in plain view across the lift shaft.
5. *A quirk as the whole level?* No: "you can't land in a wind" is the premise; the puzzle is who
   stops it, from where, and how they get back.
6. *Interchangeable roles?* No: the thermal lifts only Air, the breezes hold only Water down.
7. *Bookkeeping?* Three plates, each beside what it drives except Air's door, which is signed.
8. *Padding?* 22.4 s. The lift runs at 3 px a tick to keep its two trips short. See Length.
9. *A demanding ending with no retry?* The ending is a lift ride and two steps; no timing.
10. *A player without a gem?* Water's hangs under the loft roof, out of her own jump, and is reached only from
    Air's head (the solution keeps her aboard as Air carries her out of the wind); Air's is at the top
    of the loft breeze.
11. *A campaign name?* No.
12. *A gate held with a head?* There are no gates; the hatch latches and only ever stops riders.
13. *A rider going where only the carrier should?* Water rides Air exactly where she is meant to:
    up the thermal and out over the loft. On Air's doorstep a rider gains nothing (the door plate is
    under Air's feet, not hers).
14. *A plate on a one-way ledge?* No one-way tiles anywhere.
15. *Too long or too abstract?* No.
16. *Nothing to do but the solution?* Four wrong plans, above.

## Kinship with the campaign

**Lend a Hand** (t03) is a human ladder up a cliff, then a lift for whoever stayed below. Here the
one who stays below has to go up first and come back down, the lift is plugged until she has, and
it is driven by the climber's own door, the wrong way round: down while she is home, so she has to
leave home to send it up. **Thermals** (l36) and **Slow Fall** (l87) are about how the wind carries
or holds Fire and Water; here the wind is the lock on a door rather than a road past an obstacle.
**Catch the Lift** (l58) has a far button that the lift will not wait for; here the lift waits for
ever, and the question is only who stands where.

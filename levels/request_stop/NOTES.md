# Request Stop

**Introduces:** the warm air stops a tower level with the door only while Earth is in it, so
Earth is the ballast every light passenger needs, and the ballast has to come back for the second
one.

A 1.54 thermal, two tiles wide, is the only way up, and Air is the bus: the warm air lifts her with
up to two riders and parks the tower with its top rider's feet at the top of the column. That is
exact only while Earth is aboard (measured: Earth alone on Air, or Water on Earth on Air, park to
the pixel). Light riders float it higher: Water alone on Air hovers half a tile above the stop,
and the stop is a tunnel one tile high, so she sails straight past it. The tunnel holds a long
wide door keyed by a plate at the column's top. It opens from its far end and clears its mouth
only after the plate has been held for most of a second, so a rider passing on the way up never
slips in. Each ride runs on a timed button in its driver's own liquid: Fire's in a lava alcove on
the ground (7 s), Water's in a water alcove upstairs (10 s). Upstairs, Water's alcove is shut
until the stone sits on the scale at the end of a one-tile corridor, and only Earth pushes stones.

## The intended solution

1. Air waits in the bay at the foot of the warm air. Earth climbs onto her, then Water onto Earth
   (the low corridor is too low to build a tower in; the bay is the only place).
2. Fire, in his lava alcove at the far end of the corridor, starts the wind.
3. Air steps into the column and keeps still. The tower parks with Water level with the stop; the
   door opens, Water walks off into the landing. Earth, now on top, parks level too and walks off
   after her. (Air, empty, sinks back to the foot when Fire's clock runs out.)
4. Water hops onto the ledge beside her alcove and waits; Earth pushes the stone along the
   one-tile corridor onto the scale, and Water's alcove opens for good.
5. Earth goes back to the landing and drops down the back stairs to the ground.
6. In the bay, Earth climbs onto Air again, and Fire, who has walked over from his alcove, climbs
   onto Earth.
7. Water starts the wind from her alcove. The tower parks with Fire level with the stop; Fire
   gets off, then Earth, then Air.
8. Everyone jumps up from the landing into the gallery over the tunnel and goes home.

Solved in 28.4 s; par 60 s (twice the solution, rounded up to 300 ticks).

## Why each player is needed

- **Air** is the bus. The warm air lifts nobody else with a rider on their head, and the stop is 14
  tiles up a shaft nobody climbs.
- **Earth** is the ballast. A light passenger parks level with the stop only with Earth riding
  under her, so he rides under Water and under Fire. He is also the only one who can push the
  stone onto the scale that opens Water's alcove, so he has to get off upstairs and come back
  down.
- **Fire** starts the first ride: his clock is over lava. He cannot start a ride and be on it (his
  alcove is the far end of the corridor), so he goes up last.
- **Water** goes up first and starts the second ride: her clock is over her own water upstairs.
  Each light player drives the other's ride, and Water's clock is upstairs, so the order is
  fixed: Water up on Fire's clock, Fire up on Water's.

## The insight

Weight is what makes the bus stop. The heaviest player does not go at the bottom (that is always
Air) but in the middle, under whoever has to get off. The second thought is that the ballast is
not dead weight: Earth must get off at the first ride after all, to put the stone where Water can
reach her clock, and walk back down to ride again. That is exactly the opposite of what the first
ride seemed to teach.

**The interlock.** Starting a ride strands the driver from it: Fire is shut out of the first ride
and Water out of the second, so neither light player can go up on a clock they started. And
setting the stone costs Earth his seat: he has to give up the ride he is on, do the one job only
he can do upstairs, and walk all the way back down the back stairs before the second ride can
carry anyone.

**The forced order, and why it is not on the wall.** Water first, then Fire, and Earth in the
middle both times. Nothing on the map says so. It follows from where the two clocks stand (one
below, one above, each over its owner's liquid) and from something nobody sees until they try
it: a light rider without Earth floats past the door.

## Likely failures and how players recover

- **Water rides Air alone.** She floats a tile above the stop and can only watch the door. When
  the clock runs out the bus sinks back to the foot. Put Earth under her. (The sign in the bay
  says it outright: "Light riders float on by".)
- **Earth on top, Water in the middle.** Earth gets off. Water, now alone on Air, floats past.
  Same recovery: Earth drops down the back stairs, and they go again.
- **Earth stays aboard on the first ride** (the ballast's lesson, applied too early). Water is up
  but her alcove is shut. Fire runs the bus again with Earth alone on Air; Earth gets off, sets
  the stone and walks down. Costs one ride.
- **Fire starts the wind before the tower is ready.** The clock is mostly spent when the bus walks
  in and runs out under the riders; the bus sinks back. Pressing a running clock winds it back to
  full, so Fire presses again from where he stands.
- **Water presses her clock as soon as she reaches it.** It lapses mid-ride, the bus sinks with
  whoever is still aboard, and she presses again.
- **Somebody drops down the back stairs by mistake.** The stairs lead to the foot; they ride again
  with Earth under them.

Nobody can die on the way. The only liquids are the floors of the two clock alcoves, each a dead
end one tile high that only its owner has any reason to enter. Every fall (the bus sinking when a
clock runs out, the back stairs) lands on rock. `recovery.mjs` plays four of these mistakes and
finishes each with the solution's own phases: all four win with nobody dying.

### Motor: the two timed rides

These are the only precision moments: each passenger has to step off before the clock that
carried them runs out. A miss is retried in place, since the bus sinks back to the foot and its
driver presses again from where they already stand. Measured on the recorded solution, from the
moment the wind starts:

- **Fire's clock (420 ticks):** the last rider off (Earth) is into the stop at tick 250, so 170
  ticks (2.8 s) remain. From the worst natural place to wait (the tower built at the far end of
  the bay, four tiles further from the column), about 132 ticks (2.2 s) remain.
- **Water's clock (600 ticks):** the last rider off (Air, who waits until Earth has jumped into
  the gallery) is into the stop at tick 437, so 163 ticks (2.7 s) remain. From the far end of the
  bay, about 125 ticks (2.1 s) remain.

No two players have to act together. The tower waits outside the column until the wind blows, so
the driver can press whenever they like and the riders simply walk in.

### Length

28.4 s. The further phase I designed and tried was an undo at the end. The gallery's gate was
the scale inverted, so the stone would have had to come off the scale again to let everyone home.
I dropped it because every place the stone could be pushed off to either shut Water inside her
alcove or blocked the stop's tunnel, each a soft-lock. The only safe version was a push that
changes nothing a player has to think about, which is padding. A third ride would only repeat the
second.

## Shortcuts that were closed

- **A light rider slips into the stop on the way up.** Holding Right through the whole rise once
  got a light rider into a plain doorway as she passed it. The stop is now a tunnel holding a
  seven-tile wide door that opens from its far end, keyed by a plate at the column's top: a body
  passing up presses the plate for about ten ticks, and the mouth needs about forty-eight. Proved
  by the shortcut **"Water rides Air alone, leaning on the stop all the way"**: it fails with "the
  wind died with water still on the bus".
- **Fire without ballast on the second ride.** Proved by **"Earth stays upstairs and Fire rides
  Air alone, leaning on the stop"**: it fails the same way.
- **Earth holds the scale himself** instead of the stone. The stone stands in the mouth of the
  scale's corridor, which is one tile high: nobody gets past a stone there, so the only thing that
  can ever reach the scale is the stone, pushed. It can only go one way (nobody can get behind
  it) and the scale is at the dead end, so it can never be pushed off again.
- **Fire starts a ride and boards it himself**, to be Water's ballast (the lower of two light riders
  parks level). His alcove is twelve tiles from the bay; running back, climbing on and riding takes
  longer than his 7-second clock. Even when it is managed, it skips nothing: Earth still has to
  go up for the stone and come back down for Fire.
- **Climbing the back stairs.** The drop is a one-wide shaft fourteen tiles high under a one-way
  ledge. A tower of three standing in it with Air jumping from the top reaches about seven tiles.
- **The alcove gate held open with a head** (`check`'s ? note): it skips nothing. The gate only
  ever opens because the stone is on the scale, and the stone never comes off.
- **A rider on a head reaching what only the carrier should**: the only heads anyone stands on are
  in the bay and in the column. The column's walls are rock except at the stop, and the bay holds
  nothing but Air's gem.

## Kinship with the campaign

The nearest campaign level is **Grand Works** (`l43_grand_works`), whose shaft needs a thermal: Air
carries a partner up it. Here the thermal is the whole level, and the thing a player does is
choose who rides *under* whom, because weight, not the wind, decides where the tower stops. Each
ride's driver is shut out of it. In this repo, **Hitchhikers** (3p) and **Boarding Calm** (3p) use
the same warm-air bus. Hitchhikers is about the order in which a tower comes apart at stops of
different heights; Boarding Calm is about boarding only while Earth holds the wind still. Neither
uses the overshoot of light riders, the ballast, or drivers who cannot ride. The novelty check
flags the core tag as close to Snuffer's and Wrong Floor's only because the words "earth" and
"rides" recur; their cores (a flame bridge put out from below; a counterweight ride down to send a
stone up) have nothing in common with this one.

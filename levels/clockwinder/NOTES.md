# Clockwinder

**Introduces:** a lift that climbs only while a timed button runs, wound lap after lap by a partner riding a little loop lift that only they can board, so the one who winds the clock never rides it.

Fire + Water, motor challenge on.

## The intended solution

1. The big lift in the middle (column 20) is **powered by two timed buttons** (350 ticks each). It
   climbs 9 tiles at 0.6 px a tick, which is 480 ticks: longer than the timer. It goes back down
   whenever the clock is not running. Pressing a running timed button starts it again from the
   full 350, so the climb is finished only by someone pressing over and over.
2. Each button hangs beside the **top stop of a little loop lift**, and can be reached from that
   platform and from nowhere else. The lower loop's boarding point is at the end of a one-tile-high
   **lava** crawl, and the upper loop's is at the end of a one-tile-high **water** crawl. Only Fire can
   reach the lava loop and only Water the water loop.
3. **Water boards the big lift first.** Fire goes through the lava crawl, hops onto the lava loop
   and presses the button each time the loop brings him up to it (one lap is about 314 ticks, and
   the button is in reach for about 90 of them). The lift carries Water to the top hall.
4. **Fire lets the clock run out.** The lift comes back down only once the timer is dead, so Fire
   stops pressing (the last press carries the lift 210 px, so he can stop as soon as it is that
   close to the top), rides his loop down and walks back to the big lift.
5. Meanwhile **Water goes through the water crawl and rides the water loop, but does not press yet.**
   If she winds before Fire is aboard, the lift stays at the top and never comes down for him.
6. Fire hops aboard at the bottom. Now Water winds, lap after lap, and the lift carries Fire up.
7. Fire steps off to the left. Water rides her loop down, comes back through the crawl, hops the
   open lift shaft and stands on the **freeze pad**. The pool in front of the exits freezes; Fire
   crosses, then Water walks through her own water to her door.

**Gems.** Each gem hangs one tile above its loop's button, at the very top of the winder's shaft.
The rider reaches it only by hopping from the platform during the top pause, which is the same
90-tick moment in which the button has to be pressed. Hop too early or come down too late and that
lap's press is missed, the clock lapses and the partner on the big lift starts sinking. So the gem is
taken by winding well, not by a separate errand: Fire's in the first phase, Water's in the second.

## Why each player is needed

- **Fire** is the only one who can board the lava loop, so the only one who can wind the clock while
  someone is at the bottom of the big lift's ride.
- **Water** is the only one who can board the water loop, so the only one who can wind the clock
  from the top for whoever is still below, and the only one who can freeze the pool for Fire.
- Nobody can wind for themselves: the buttons are in shafts of their own, and one press lifts the
  big lift only 210 px of its 288 px climb. The lift has left by the time the presser could get back.

## The insight

The person who keeps the lift going is the one person who cannot be on it. The help has a second
half that feels wrong: to get the lift back for the winder, the helpers have to **stop**. Fire has to
let his clock die, and Water, now at the top and eager to help, has to keep her hands off her button
until Fire is aboard, or the lift stays up out of his reach.

The order is forced by the liquids. Fire can never be wound up first, because nobody but Fire can
reach the lower button. That is visible once you see whose liquid each loop stands in. What is not
visible is the waiting.

## Likely failures and how players recover

- **Missing a lap.** The lift sinks back while the clock is dead and climbs again from wherever it
  is at the next press. It costs time, never the level. This is the motor beat: about 90 ticks to
  press in, once every lap of about 314 ticks, for the 480-tick climb. It can be retried on every lap.
- **Water winds as soon as she is up.** The lift stays at the top while Fire waits at the bottom.
  Water stops, the clock runs out, and the lift comes down.
- **Fire presses once and runs to ride.** The lift leaves without him, rises 210 px and sinks back
  empty, and by then the timer is spent. Shown by a shortcut script.
- **Walking into the open lift shaft at the top.** A fall back to the bottom hall. Fire can wind
  again from his loop, so nobody is stranded. Fire falling down it has to be wound up a second time.
- **Falling off a loop at the bottom.** The loop's lower stop is one tile above its own liquid, so
  the owner lands in their own liquid and walks out. The lift settles on nobody's head in a pit.
  All three lifts' lower stops are raised a tile for exactly this reason: nobody can be trapped in a
  one-tile hole under a platform.
- **Water leaving the freeze pad early.** The pool stays frozen 300 ticks after she leaves. If Fire is
  too slow, she steps on again.

## Shortcuts that were closed

- **Press once and ride** (script: *Fire presses once and runs back to ride the lift*): the climb is
  480 ticks and the timer 350. The lift leaves the moment the button is pressed, and Fire, coming
  back from his loop, cannot get to it before the timer is spent. Fails with the lift still at the
  bottom.
- **Water winds from the lava loop so Fire can ride first** (script): the lava crawl is one tile high,
  so nobody can jump over it or ride on Fire's head through it. Water dies in the lava.
- **Riding on a partner's head through a crawl** is impossible for the same reason (one-tile roof).
- **Climbing the shafts**: the big lift shaft and both loop shafts are one tile wide and walled to
  the top, and the buttons sit five tiles above the loops' boarding points, out of jumping reach.
- **Both on the big lift** (one on the other's head): possible, but then nobody is winding, and a
  dead clock never moves the lift.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (l88), where a lift runs only while a turbine
spins and each turbine spins only for a moment, so a timed signal has to be kept alive during a ride.
What is different here is who keeps it alive and from where. The winder is on a second machine, a
loop lift that goes nowhere and brings them back to the button once a lap. That machine is
element-locked by the liquid at its foot, so the winder can never be the rider. The level is then
about handing the clock over: the first winder must stop, and the second must wait before starting.
**Paternoster** (l64, another player count) also uses loop lifts, but as transport. Here the loop's
only job is to bring someone back to a button.

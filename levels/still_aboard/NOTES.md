# Still Aboard

**Introduces:** the plank forgets a flier, the rope remembers one. A seesaw lets go of a rider the instant
their feet leave it; a pulley goes on counting whoever jumped off its pan until they land somewhere else.
Both machines stand at the foot of one gale, and which one you take off from decides whether your weight
stays behind.

Fire + Water + Earth. Motor challenge off: every jump is a hop of one or two tiles or a ride on the gale,
nothing is timed, every door is held for as long as you hold it, and every mistake can be undone.

## The machines

- **The rope.** The near pan hangs in a tall shaft just left of the gale, its top stop twelve tiles up; Earth's
  lift pan is in Earth's hall on the far right and rises four tiles to the gallery. The lift hangs from a
  snatch block (ratio 3) with a weight of its own (½), so Earth aboard pulls with 2.5/3 ≈ 0.83 and **one light
  body on the near pan is enough to send Earth up**. Empty, the lift side is heavier and the near pan rests at
  the top. The rope is slow (0.4 px a tick): the ride is a wait, not a window.
- **The plank.** A seesaw just right of the gale's foot. Its far end runs under the rock into a sealed
  one-tile chamber holding a crate, and a plate hangs where the crate sits **when the plank is level**. One
  light body on the near end balances the crate (1 against 1): level, plate on. Nobody: the crate sinks.
  Two bodies, or anybody standing on a partner's head (the plank sums riders), or Earth: the crate rises past
  the plate. Only exactly one light player holds it.
- **The gale** (2.7: Fire and Water, never Earth) starts three tiles above the hall floor, so you enter it by
  jumping. A **cap** plate hangs at its top.
- **The gallery door** needs both the cap and the level plank (`required: 2`). The **top door**, on the
  corridor from the top of the gale to Fire's and Water's exits, opens while Earth stands on the **scale** at the
  far end of the gallery.
- Fire and Water start at the gale's foot; Earth starts alone in its hall, walled off from them.

## The intended solution

1. Earth walks onto its lift. Fire hops onto the near end of the plank: level, the plate is on.
2. Water rides the gale up, drifts left out of it over the shaft and drops onto the near pan at its top stop
   (taking her gem). She alone outweighs Earth: the pan sinks all the way to the hall and Earth rises to the
   gallery (taking its gem).
3. **Water jumps from the pan straight into the gale.** The rope still counts her, so Earth stays up. She
   hovers on the cap: cap and plank together open the gallery door.
4. Earth walks through to the scale at the far end: the top door opens.
5. Water drifts out onto the top corridor (the rope lets go of her now, and the empty lift sinks: harmless,
   Earth is off it). Fire steps off the plank, rides the gale up and follows her. Both go through the top door
   to their exits.
6. Earth stays on the scale until both are through, then walks back to its door by the gallery entrance.

The recorded solution takes 30.6 s; par is 90 s.

## Why each player is needed

- **Earth** is the only one heavy enough for the scale, so nobody reaches the top door without it, and it
  cannot leave its hall except on the lift.
- There are **three jobs and two light players**: a weight on the rope (Earth's lift), exactly one body on the
  plank, and a hand on the cap. Earth cannot do any of them (it is on the lift; it tips the plank past level;
  no wind lifts it). The only way to cover three jobs with two players is for one of them to be the rope's
  weight and the cap's hand at once, and that only works because the rope remembers a flier.
- Remove Fire or Water and the plank or the rope is empty when the door is needed.

## The interlock

Every step that opens something closes something else. The flier's landing takes her weight off the rope and
the empty lift sinks away from the gallery; Fire stepping off the plank to go home un-presses its plate and
shuts the gallery door behind Earth; and Earth stepping off the scale shuts the top door, so Earth has to stay
on it as the keeper until both light players are through. The order of jobs is forced, not chosen: whoever is
the plank's weight can never be the flier.

## The insight

The plank and the rope look like the same kind of machine, both weighing whoever stands on them, and the gale
stands between them, so either rider can jump into it. But leaving the plank by the wind takes your weight off
it at once, while leaving the rope's pan by the wind does not: you are still aboard until you land. So the
player who flies to the cap must be the one who rode the rope down, and the plank needs someone who stays
put. Said in one sentence: *take off from the rope, never from the plank.*

## Likely failures and how players recover

- **Both light players ride the rope** (it is the obvious way to lift Earth), and one flies to the cap. Earth
  rises and the cap is held, but the plank is empty and its plate is off: the door stays shut. Recovery: the
  one still on the pan walks off onto the floor and hops onto the plank (the flier still holds the rope up).
- **The plank-holder flies to the cap**, with the other on the rope. The plank swings back the moment they
  leave it: the door stays shut. Recovery: come down (drop out of the gale's side), stand on the plank again,
  and let the rope rider be the flier.
- **The rope rider walks off the pan onto the floor and then takes the gale.** Landing on the floor takes her
  off the rope: the near pan rises, Earth sinks back to its hall. Recovery: ride the gale up and drop onto the
  pan again; Earth is still standing on its lift.
- **Two on the plank** (or one on the other's head): the crate is lifted past its plate. One steps off.
- **Somebody stands in the one-tile pit under the near pan's bottom stop** while it comes down: the pan stops on
  their head (measured: it halts 14 px short). Whoever is on the pan steps off onto the floor, the rope lifts the
  empty pan back up, and the pit is free. Slow rope, no window, nothing lost.
- **Earth leaves the scale too early**: the top door shuts on whoever is not through yet; Earth walks back.

## Shortcuts that were closed

All three are scripts in `shortcuts` in `solution.mjs`, and `check` reports each one failing:

- *Both light players on the rope, Water flies to the cap, nobody on the plank*: fails because Earth waits at
  the shut gallery door.
- *Fire weighs the rope, Water holds the plank and flies to the cap from it*: fails the same way: the plank
  forgot Water.
- *Water walks off the pan and takes the gale from the floor*: fails because Earth sinks back to its hall and
  never reaches the scale.

By construction:

- **Earth's hall is walled off** from the gale side (the crate's chamber is the wall), so nobody can be a
  ladder for Earth into the gallery, and Earth can never reach the plank. The gallery floor is four tiles above
  the lift's bottom stop, more than anybody jumps.
- **The crate's chamber is sealed**; a player on the near end cannot step onto the far half (a rock post), so
  nobody can stand in the plate or sit on the crate.
- **The cap is only reachable in the gale.** The top corridor starts a tile to the right of it.
- The plank reads **exactly one** body, so a tower or Earth cannot hold it either.

## Kinship

The rope part builds on `rope-keeps-the-jumper`, used before at three players by Airborne Escrow and Windage
(and by Ballast elsewhere). An earlier draft of this level used it alone, and it came out as Windage again
(Earth on the lift, the light players blown off the counterweight pan), so it was thrown away. What is new
here is the seesaw beside it, which *forgets* a flier (measured, not assumed), and a door that needs both
machines at once, so the puzzle is no longer "fly off without unloading" but "which balance may you fly from".

The nearest campaign level is **Hoist** (a gale, a plate held by weight, a door at the top); there nothing
remembers anyone, and the question is who holds the plate, not where you take off from.

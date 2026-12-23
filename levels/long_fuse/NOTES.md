# Long Fuse

**Introduces:** a crate on a slow belt as a fuse. The gate upstairs is open only while something is
on a plate lying on the belt, and the crate presses it only while it rides across. So whoever sets
the crate going can be the one who goes, if they get round to the gate in time. And the belt runs
only while the wind blows, so the wind that lifts you to the gate is what burns the fuse.

Group: Fire + Water + Air. Motor: on.

- **The hall** (below): a long belt running west, with the plate `match` on it near the west end.
  At the east end, the crate sits on the gale's foot plate, under a little always-on gust. The gust
  lifts Fire, Water or Air off that plate at once, so only the crate can hold it. Water's freeze pad
  is in the alcove past the shaft. A short belt at each end of the long one always runs, so the
  crate can never be pinned in a corner.
- **The gale** (2.7) up a one-wide shaft. It blows while the crate is on the foot plate, or while
  Air touches the turbine in the room past the gate. **The long belt runs only while the gale
  blows** (the sign says so).
- **The gallery**: Water's pool under a one-tile roof (no riders, no gliding, no jumping) runs
  right up to the gate. The gate stands in the same corridor, over a fast belt that sweeps whoever
  passes into the exit room. The pool stays frozen 1.5 s after Water leaves her pad.
- Ways back down for anyone stranded: a drop-through ledge on the landing, and a chute at the far
  end of the exit room. Both are far too tall to climb.

## The intended solution

1. Fire hops over the crate (the gust carries him over it), takes his gem at the far end of the
   hall and stands on the plate on the belt, walking against it. The gate upstairs opens. Water
   takes her gem in the alcove and goes back onto her pad: the pool freezes.
2. Air rides the gale up (the crate is holding it on), walks the ice and goes through the gate.
   Fire steps off the plate. Air takes her gem and stands at the turbine. The gale now has two keys.
3. Fire hops back over the crate and pushes it off the foot plate onto the belt. The wind stays on
   (Air), so the belt carries the crate west towards the plate. Fire races it: up the gale, over the
   ice (Water still on her pad), and through the gate while the crate rides over the plate.
4. Water leaves her pad and Air steps off the turbine. The wind dies and the belt stops with the
   crate past the plate at the west end. Water gets behind it and pushes it back up the stopped belt
   as far as it will go: she is cutting her own fuse. Then she goes round to the foot of the shaft.
5. Air steps back onto the turbine. That lights the fuse: the gale lifts Water and the belt starts
   carrying the crate west. Water rides up, walks her own pool, and goes through the gate while the
   crate rides over the plate. Air holds the wind until she is through. Everyone goes home.

29.4 s, all three gems, par 60 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Water** is the only one who can freeze the pool, and the pad is downstairs. Air and Fire cross
  on her ice, so she has to be below for both crossings. That makes her last.
- **Air** is the only one who can keep the wind on from upstairs (the turbine). Until somebody is on
  it, the crate is the wind's only key and cannot also be the fuse. She has to go first, and then
  she works the wind for the other two: on for Fire's race, off so Water can push, on again to
  light Water's fuse.
- **Fire** holds the plate for Air (whoever holds it can never be the one it lets through), then
  frees the crate and runs the first race. His role is "the one who is neither": nothing he does
  needs fire. But the group has exactly one such player, and the level needs exactly one.

## The insight

The crate has two jobs. On the foot plate it keeps the wind on. On the belt it holds the gate
open, briefly and for exactly one player. It can only do the second once Air is upstairs keeping
the wind for it. And the fuse burns only while the wind blows, so stilling the wind is how a fuse
gets cut again.

## Two plausible wrong plans

- **"Water goes first: she walks her own pool, she needs nobody."** Then nobody is on the pad and
  the pool behind her is open water: Air and Fire cannot cross. (She can come back down the chute
  from the exit room and take up her post.)
- **"Air goes last: she flies."** Whoever goes last needs the crate as a fuse, so it has to leave
  the foot plate, and then nothing keeps the gale on: its other key is her own turbine, past the
  gate. (She holds the plate for Fire and then finds the gate shut with the crate still on the
  foot plate.)
- And the third, **"Fire last"**: once Water has gone up, the ice outlasts her by only 1.5 s, and
  Fire's race up to it takes longer.

## Likely failures and how players recover

Proved in `recovery.mjs` (each case recovers in place and wins with nobody dead):

- **A. Fire dawdles** after lighting the fuse and reaches the gate after it has shut. He walks back
  off the ice to the landing. Air stills the wind, Water pushes the crate back up and returns to
  her pad, Air relights it, and Fire crosses again.
- **B. Water cuts her fuse too short** (the crate only halfway up) and misses. Air stills the wind,
  Water walks back over her pool and drops down the shaft, pushes the crate all the way, and Air
  relights it.
- **C. Air steps off the turbine mid-race.** The gale drops Fire and the belt stops the crate where
  it is, so the fuse pauses with the wind and nothing is lost. She steps back on.
- **D. Air walks into the crate at the start** and shoves it off the foot plate. Wind and belt die
  together, so the crate stays at the top of the belt, and Fire pushes it back on.
- **E. Water goes first**, through the gate while Fire holds the plate. Air cannot cross. Water takes
  the chute at the end of the exit room back down to her pad.
- **F. Everybody rides the gale at the start.** The crate keeps the wind on and nobody is below to
  move it. Fire and Water drop back down through the ledge on the landing.
- **G. Water shoves the crate into the far corner.** The end belt always runs, and carries it back
  out the moment she lets go.

Nothing on the motor path can kill: there is no sludge anywhere, the gate's belt only sweeps you
into the room, and a missed gate leaves the runner standing at it. The only deadly thing is the
pool for Fire and Air, and it is ice while Water is on her pad. When she leaves, whoever is on it
has 1.5 s to walk off (the pool is seven tiles, under a second's walk).

## The motor challenge (motor: on)

Two precision moments, both races against the fuse, both retried in place (cases A and B):

- **The gate window** is the crate's ride over the two-tile plate at 0.75 px a tick. Measured: the
  gate is passable (30 px or more open) for **109 to 117 ticks (1.8 to 1.95 s)** per pass. A
  runner who arrives early simply waits at it (Fire on Water's ice, Water on her own water).
- **Fire's race**, from where he kicks the crate off the foot plate: he can lose **196 ticks
  (3.3 s)** and still make the gate (200 fails).
- **Water's race**, from the foot of the shaft with the crate pushed to the top of the belt: **203
  ticks (3.4 s)** to spare. From the worst natural place, still behind the crate when Air lights
  it (so she has to hop the crate, the gust and the step first): **97 ticks (1.6 s)** (101 fails).
- No two players' jumps have to be synchronised. Air lighting the wind is her choice, not a window:
  Water waits for it.

## Shortcuts that were closed

Scripted in `solution.mjs` under `shortcuts`. `check` runs each one and reports why it fails:

1. **Water goes first** (fails: Air dies on the open pool).
2. **Fire goes last**, Water second while Fire holds the plate (fails: Fire dies on the pool, which
   thawed 1.5 s after Water left the pad, long before his race reaches it).
3. **Fire stands in the gust on the foot plate** instead of the crate (fails: the gust holds him off
   the sensor, the gale never blows, and Air waits at the foot of the shaft).
4. **Air holds the gate on her head from inside** (fails: the belt under the gate sweeps her into
   the room, x 32.31; she cannot stand under it).
5. **Air goes last** (fails: she reaches the gate with nobody on the plate and the crate still
   holding the wind).
6. **Fire waits on the ice by the gate and Water kicks the crate** to bring both through on one fuse
   (fails: Fire dies when Water leaves the pad).
7. **Fire lights it and waits on the ice, and Water follows as late as she dares.** Scanned over
   every departure: leave while the crate is more than seven tiles out and Fire dies on the thawing
   ice; leave later and Water reaches the gate after it has shut (default: seven tiles, Water stuck
   at x 29.2).
8. **The wind is stopped while the crate is on the plate**, so the belt parks it there and the gate
   stays open (fails: nobody below can rise without wind, and turning the wind back on moves the
   crate off; Water stuck at the shut gate).

`check` lists no **? notes**: the only door is over the sweeping belt.

Also closed while building: the gate first stood over a sludge sill, which made a late jump through
a closing gate deadly. Then came a one-body airlock (gate, cell, inner door), which leaked: an open
door's tile is floor too, so two bodies fitted, and the second followed under a door resting on the
first. The crate could be pushed into a corner from which nobody could get behind it, and the whole
party could ride up and be stranded with the wind held on by the crate. The always-running end
belts, the ledge and the chute fix those.

## Novelty

`node tools/novelty.mjs long_fuse`: **PASS (invented)**. Two keys coined here:

- `crate-is-a-fuse`: the crate riding a slow belt across a plate is a timed key you set by where you
  put it down, so the setter can be the one who goes, but only one per burn.
- `wind-burns-the-fuse`: the belt runs only while the gale does, so the wind is both the runner's
  lift and the fuse's flame. Whoever keeps it on lights the fuse, stilling it pauses the fuse, and
  only a stilled belt lets the crate be pushed back to cut a new one.

Also tagged `twist-order`, `freeze-bridge`, `timed-window`.

## Kinship with the campaign

Nearest is **Flash** (`l73_flash`): a boulder rolls over a plate nobody else can reach and the gate
opens for a moment, and then the party walks through under a gate resting on a head. Here the
moment is set by the players (where the crate starts on the belt), paused and restarted by the wind,
and spent by the one who set it. Each pass lets exactly one player through (no head can hold this
gate), so the fuse has to be burned twice, by two different runners, with the wind stilled in
between. **Updraft** (`l62_updraft`, a gale that blows for a few seconds) is a clock on the ride.
Here the ride is free and the clock is elsewhere, on the belt the ride powers.

## Length

29.4 s. It is under 30. These further phases were tried, the first one built, the other two worked
through on paper:

- **The crate starting at the west end of the belt** (the first build), so that it first has to be
  pushed up onto the foot plate. Measured: seven seconds of shoving against the belt with no
  decision in it, which is padding.
- **A second gate on the same fuse**, at the foot of the shaft (the crate's ride as a two-stop
  timetable). A runner who missed the upper gate could drop back into the shaft bottom, behind the
  shut lower gate, with nobody left below to open it. It soft-locked, and the extra stop added no
  decision.
- **The crate starting on the plate with a lever to start the belt.** It only added a lever throw.

Every phase that is in the level is puzzle: who goes first, who holds the ice, freeing the crate
from the wind, cutting the second fuse.

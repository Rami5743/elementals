# Plate Spinner

**Introduces:** a juggler: a slow lift that climbs only while two turbine clocks both run, set a
hall's length apart, so Air keeps it going by running from one to the other and back, and can
never ride it herself.

Fire + Water + Air, motor challenge.

## The intended solution

1. Fire and Water step onto the lift (two tiles wide, in a notch at the right of the ground hall).
   Water stands on the right, because she has to step off first at the top.
2. Air winds the turbine next to the lift, runs twelve tiles to the far one and winds it, and the
   lift starts up. From then on she runs back and forth, touching each turbine before its ring
   runs out, about two and a half rounds until the lift reaches the top (597 ticks of climbing).
3. At the top, Water wades her own pool under the low roof to the freeze pad on its far bank and
   stands on it. The pool freezes.
4. Fire crosses the ice, hops over Water and lights the torch. The torch starts the breeze in the
   one-wide shaft at the far left of the ground hall.
5. Air stops juggling (the lift sinks back to the bottom), takes her gem in the annex beyond the
   lift notch, rides the breeze up and walks along the top floor, hopping the empty lift shaft.
6. Water is still on the pad, so the pool is still ice. Air crosses and hops over her. Then Water
   wades home, last, to the nearest door.

Gems: Fire's over the start (a jump), Water's over the annex floor (a jump on the way to the lift),
Air's high in the annex corner, taken while the others are lighting the torch.

## Why each player is needed

- **Air** is the only one who can wind a turbine, and the lift wants both turbines running at once
  (`required: 2`). She is also the only one the breeze lifts.
- **Water** is the only one who can wade the pool and the only one who can freeze it. The low roof
  over the pool (one tile of headroom) means nobody rides across on her head.
- **Fire** is the only one who can light the torch, and the torch is the only thing that starts the
  breeze, which is Air's only way up.

## The insight

The flier is the one who has to stay at the bottom. Each turbine runs 360 ticks after Air last
touched it, the lift needs about 600 ticks of both, and the turbines are twelve tiles apart. So
nobody who winds them can also ride, and the two who ride have to make the juggler her own way up.
Then the ice has to be held for her too: Water's job does not end when Fire is across.

## Timing (the motor part)

- **The juggle** is the one precision moment. Running straight between the turbines, Air comes back
  to each with **144 to 147 ticks (2.4 s) of its 360 left** (measured on the recorded solution:
  rewinds at ticks 493, 612, 728, 844, 960, 1076 and 1192, each with 144-147 ticks to spare). The
  lift needs that for 597 ticks, so she has to rewind each turbine two or three times.
- Nothing else is timed. Water holds the pad as long as needed, and nobody has to beat the pool's
  thaw (180 ticks after the pad is let go). No two players have to synchronise a jump or a press.

## Likely failures and how players recover

All four are played out in `recovery.mjs` (`node levels/plate_spinner/recovery.mjs`), and each wins.

- **Air misses a rewind.** While either clock is out, the lift is off and sinks back slowly
  (0.75 px a tick). When she winds it again it climbs on from wherever it had got to. Nothing is
  lost but a few seconds, and the riders never have to get off.
- **Air gives up halfway.** The lift goes all the way down with Fire and Water still on it, and she
  starts the juggle again.
- **Everyone tries to ride.** Air winds both and jumps aboard on a partner's head. The lift climbs
  for a few seconds, the first clock runs out, and it sinks back to the bottom with all three on
  it. They step off and start again (this is also a shortcut script, below).
- **Water goes home as soon as the torch is lit.** The pool thaws 3 s later, long before Air can
  ride up and get there (about 330 ticks from the torch at best). Air waits at the low roof. Water
  wades back to the pad and freezes it again.
- **Somebody falls down the empty lift shaft** after the lift has sunk (stepping off on the wrong
  side at the top, then walking into the hole). They land at the bottom. Air, still down there,
  juggles once more and sends them back up; if Air is already up top she can drop down the lift
  shaft to do it, and the breeze, which stays on, takes her back up.
- There is no death in any of these. The only deadly tiles are the pool's water, which kills Fire
  or Air only if they walk into it while it is plainly not ice.

## Shortcuts that were closed

- **Air rides with the others** (shortcut script *Air winds both clocks and rides up with the
  others*): the lift needs 597 ticks of both clocks, one winding gives at most 360, and the lift
  sinks back to the bottom. `check` reports everyone back at the bottom after 3000 ticks.
- **Water carries Fire across the pool on her head** (shortcut script *Water wades the pool with
  Fire on her head*): the pool is under a roof one tile high, so Fire is scraped off at its mouth
  (`check`: Fire stuck at x=22.66).
- **A tower up a shaft.** The top floor is 14 tiles above the ground hall; three players jumping in
  turn reach about 11. The breeze shaft is one tile wide and only blows once the torch is lit.
- **Fire jumps the pool.** It is five tiles wide (Fire's widest is three) and under a one-tile roof,
  where nobody jumps at all.
- **Air flies up before the torch.** The breeze is off until then, and Air jumps 3.75 tiles.
- **One rider.** Fire alone cannot cross the pool and Water alone cannot light the torch; `check`'s
  co-op test (each player idle in turn) fails for all three.
- No doors, so nothing can be held open with a head.
- `tools/audit.mjs` lists the level as "thin, 2 barriers" because it counts every turbine as an
  element barrier. The two turbines here block nobody's path: they are the two halves of the one
  machine the level is about, the juggle. The level's one element barrier in the usual sense is the
  pool, which Water's pad turns to ice.

## Length

The recorded solution runs 33.8 s; without the three gem detours the run is about 28 s. The second
phase, Water keeping the ice until Air has crossed, was planned in from the start and is real: with
the pool's 3 s thaw, letting go of the pad early always strands Air. A further phase I tried and
dropped: a second juggle up top for Air's own ride, Fire and Water each winding a timed button. It
was not puzzle, because two players can simply stand one at each button, so there is nothing to
juggle; it would only have been waiting.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (2 players, Earth + Air): a lift that runs only
for a moment after each turbine touch. There Air rides the lift and hops off to touch the turbines
on the way up. Here she can never ride: the lift wants two clocks at once, at the two ends of the
ground hall, so the action is running back and forth between them while others ride, and the level
is then about the riders building the juggler her own way up. The frame (each ride powered from the
other's end) is the 2-player level Crosswind Hoist's idea, new at three players.

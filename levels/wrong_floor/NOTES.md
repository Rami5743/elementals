# Wrong Floor

**Introduces:** the lifter is the only unloader. The stone rises on the rope only while Earth rides
the counterweight pan down, and only Earth can push it off at the top, so whenever it arrives he
is on the wrong floor. A brake catches it up there, and Fire flies him back up to it.

All four (Fire, Water, Earth, Air). Motor challenge **off**: nothing is timed against a run, the
only clock is the brake's two seconds after Air touches the turbine (the stone needs a fifth of a
second to pass), and every jump is a short hop. Solution 35.4 s, par 75 s.

## The map

- **Upper hall** (floor row 6). Water and Fire start here, Air by her turbine. At the west end the
  rope's **pan** (three wide, x5-7) lies flush in the floor under a low **shelf**; the shelf is the
  landing of Fire's flue. In the middle a rock **block** (x13-17) holds a one-tile **corridor**:
  a grating in the block's top (x14) lets you drop in, the corridor floor at x15 is the
  **brake** (a one-tile door over the cage shaft), and at its end **P**, Earth's heavy plate,
  stands on a grating over a drop to the lower hall. Fire's and Air's doors, the **turbine** (hung
  high at x19, so only a jumping Air touches it), then **G**, the gate to Earth's porch, on a
  grating over a manhole. Earth's door is behind G.
- **Lower hall** (floor row 20). Earth starts here. The pan's bottom stop (gratings, x5-7), Water's
  door, and the rope's **cage** (one tile wide, x15: room for the stone and nothing beside it) with
  the **stone** on it. A one-tile bump right of the cage means nobody can ever push the stone off
  it down here.
- **The rope** (pulley, range 14): pan down = cage up. The cage weighs half a body of its own, so
  an empty rope always sends the cage down. On a rope Air pulls 1/2, Fire and Water 1, Earth 2, the
  stone 3: the loaded cage is 3 1/2.
- **Fire's flue** (x1): a 2.7 gale rising out of lava. The lava pocket at its foot has a roof two
  tiles up, so only Fire can walk in, with one rider on his head. At the top it lets out onto the
  shelf, and a three-tile parapet keeps anyone from walking into it from the hall.

## The intended solution

1. **Fetch Earth.** Nobody upstairs can ride the loaded rope down: Fire is 1 against 3 1/2, and
   Fire, Water and Air together are 2 1/2. Fire climbs onto the block, drops through its grating
   into the corridor, walks to the plate and drops through the plate's grating into the lower hall
   (his gem is a hop east of where he lands). Earth climbs onto his head on the bank and Fire
   walks into the flue: they come out on the shelf, and Earth steps off into the upper hall.
2. **Weigh the stone up.** Water, Fire and Earth walk onto the pan: 4 against 3 1/2. The pan sinks
   and the cage rises until the stone meets the shut brake, a tile short of the top.
3. **Open the brake.** Air jumps at the turbine. The brake lets go for two seconds, the stone rises
   into the corridor, and the brake shuts again under it.
4. **Step off.** Only now Earth, Fire and Water step off the pan in the lower hall. The empty cage
   sinks away; the stone stays standing on the brake. Water goes home (her door is right there).
5. **Fly Earth back up.** Fire carries Earth up the flue again.
6. **Unload it.** Earth climbs onto the block, drops into the corridor behind the stone and pushes
   it one tile onto P. G opens. He jumps back out through the grating (his gem is over the plate).
7. **Home.** Fire and Air go to their doors; Air takes her gem in Earth's porch behind the open
   gate; Earth goes home behind G.

## Why each player is needed

- **Earth** is the only one who can push the stone, so only he can take it off the cage at the
  top. He is also the heavy end of the counterweight: without him the pan weighs at most 2 1/2
  against 3 1/2. Those two jobs are on different floors, which is the level.
- **Fire** is Earth's only way up. The gale lifts Fire, Water and Air alone, but only Fire can
  stand in the lava at its foot, and the pocket's two-tile roof lets him in with exactly one rider.
  He is also one of the weights: Earth alone (2) is not enough.
- **Water** is the third weight. Earth and Fire are 3 against the loaded cage's 3 1/2, so the cage
  stays down; Earth, Fire and Air are 3 1/2, an exact tie, because Air is half a body on a rope.
  Earth, Fire and Water are 4.
- **Air** is the only one who can spin the turbine, and the brake is the only thing that keeps the
  stone up once Earth has stepped off the pan. She cannot be a weight instead of Water (half a body
  only ties), so she is the one who stays upstairs.

## The insight

To lift the stone Earth has to go down, and the moment it arrives he is downstairs: the climb the
party has just made for him is the one he has to make again. The level says it twice. He starts on
the wrong floor, and the first thing everybody does is bring him up; the second is to send him
straight back down.

## Likely failures and how players recover

- **Trying the rope without Earth** (Fire, Water and Air on the pan) or with Air as the third weight
  (Earth, Fire, Air): nothing moves. Recovery: swap Air for Water.
- **Earth waits downstairs for the stone to come to him.** Nothing upstairs is heavy enough; Fire has
  to come down for him through the plate's grating.
- **Stepping off the pan before the brake has shut**: the stone rides back down, and the lighter pan
  carries whoever is still on it back upstairs. That is the opening position again: Fire comes down
  through the plate's grating, flies Earth up, and the three ride once more. Air touching the turbine
  again while the stone stands on the brake drops it straight back onto the cage, the same position.
- **Air jumps too early**: the brake shuts again before the stone gets there, and the stone stalls
  under it. She jumps again.
- **Everybody rides, Air included:** the stone stalls under the brake with nobody upstairs.
  Recovery: Fire and Air step off; the pan (Earth and Water, 3 against 3 1/2) carries those two back
  upstairs, Fire flies Air up, and the three ride again without her.
- **Earth stands on P himself:** G opens, but he can never be home; the gate stands on a grating,
  so whoever stands under it to hold it is posted down the manhole instead.
- **Somebody else waits in the corridor beside P** when the stone arrives: they cannot get past it
  (one tile high) and cannot push it, so they drop out through the plate's grating.
- Nothing can be lost (`recovery.mjs` plays five of these and wins every time). The stone is only
  ever on the cage, on the brake or on P: the bump downstairs means it can never be pushed off the
  cage, the corridor is one tile high so Earth can only ever be west of it up there (and he is never
  upstairs when it arrives, because it rises only while he rides the pan), and a stone standing on
  the brake that falls drops straight back onto the cage. Everyone can always get down (the pan, or
  the plate's grating) and back up (Fire flies, and carries the others one at a time).

## Shortcuts that were closed

All five are scripts in `solution.mjs` and `check` proves each one fails:

- **Earth holds P while a partner holds G with their head.** G stands on a grating over a manhole:
  a gate that shuts on somebody posts them down it, so nobody can be its doorstop (the script fails
  with Fire posted to the lower hall and Earth shut out).
- **Fire, Water and Air lift the stone without Earth**: 2 1/2 against 3 1/2, nothing moves.
- **Earth, Fire and Air**: 3 1/2 against 3 1/2, an exact tie, nothing moves.
- **Water flies Earth up the flue**: the only way into the gale is through the lava (Water dies).
  The pocket is two lava tiles wide under a two-tile roof, so nobody can hop it.
- **Earth rides the cage up standing on the stone** (the cage is one tile wide, so there is no
  room beside it): 5 1/2 against at most 2 1/2 on the pan.
- Not scripted, because the numbers are far off: climbing back up the pan's shaft by a boost (the
  shaft is 14 tiles; a three-player boost reaches about 11), and jumping the parapet into the flue
  from the hall (three tiles, against Earth's 2.4 and Fire's and Water's 2.7).
- `check` raises no "can be held open" note: G is the only gate a body could stand under, and it
  stands on its manhole. The brake is a floor, not a doorway.

## Length

The core (weigh the stone up, catch it, fly Earth back) runs about 20 s on its own. The first
phase, Earth starting downstairs with nobody able to ride the loaded rope down to him, is the
further phase: it is real puzzle (Fire has to find the way down through the plate's grating, and
it teaches the flue before it matters) and it brings the solution to 35 s. A loading phase, Earth
pushing the stone onto the cage himself downstairs, was tried first and dropped: on a flat floor
any stop that halts the stone also lets it be pinned where Earth can never get behind it.

## Kinship with the campaign

The nearest campaign level is **Counterpoise**, where the whole party's weight lifts a boulder on a
seesaw and it is left on a ledge. Here the weighing is only the middle of it: the one heavy player
is needed on both floors, a brake has to hold the stone because nothing on the scale can, and the
way back up is somebody else's. In this repo the nearest is **Hoistway** (Earth and the boulder take
turns as each other's counterweight on one rope). Here the stone can never be Earth's counterweight
(it has to stay up), the rope is never Earth's way up at all, and what solves it is a brake and a
second element's lift, so the plan is a round trip rather than a swap.

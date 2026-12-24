# Cross Purposes (`cross_purposes`): Fire + Water + Earth + Air

**Introduces:** a one-seat ferry whose clock only the last passenger can start. Air glides one rider
at a time across the chasm, but only through a door opened by a clock she can reach only from Fire's
head, and only Fire can stand under it, so Fire has to fly last. Water's pad freezes the far landing
for every arrival, and the same tile stills the breeze that is Air's only way home, so Water counts
each flight in and each return out (`landing-ice-stills-the-ferrys-wind`, coined here).

Motor challenge: on. There are exactly two precision moments, the two clock runs (one per flight),
and they are the same move. Each window is measured below.

## The map

- **The launch hall** (west, floor row 10). The **clock** is a turbine at the top of a one-tile
  chimney (x=4) over a single **lava** tile: only Fire can stand there, and Air reaches the clock
  only by jumping from his head (from Earth's head on the next tile there is no jump at all,
  because the hall is two tiles high). The clock runs 320 ticks and
  holds open the **lip door** at the end of a two-tile **tunnel** (x=10–11). Beyond the door is the
  **lip**, a single tile over the chasm.
- **The pocket** (x=6–9) is four tiles high: the only place where anyone can climb onto Air, and
  where Air climbs onto Fire to be carried into the niche.
- **The chasm** (x=13–24) has sludge at the bottom. Air jumping off the lip with one rider glides
  down onto the **landing**, a five-tile pool (x=25–29) that is ice only while Water stands on her
  pad. A full glide always comes down on the pool (at about x=28); one that doesn't jump falls short.
- **The far hall** (x=31–35) and the **nook** behind the nook door (x=36), with Fire's and Air's
  exits. The nook door is open only while something heavy stands on the **scale** (x=33). Earth's
  exit is beside it.
- **Water's corner** (x=1–2): her pad, which freezes the landing, shares its tile with a plate wired
  inverted to the **breeze** in the far hall (x=31). The breeze carries Air up to a one-tile
  **corridor** floored with mist (Air only) that drops her back into the pocket.
- **Fire's way back:** a one-way hatch (`=`) in the far hall's floor (x=34) drops into a one-tile lava
  tunnel under everything, and a gale beside the niche (x=5) lifts him back up into the launch hall.

## The intended solution

1. Water stands on her pad from the start (she takes her gem from the alcove above it): the landing
   is ice and the breeze is still.
2. Air climbs onto Fire in the pocket, and Fire carries her into the lava niche.
3. Air jumps up the chimney into the clock. **The first clock run:** she hops off Fire, walks to the
   pocket, Earth climbs onto her, and she carries him through the tunnel onto the lip, jumps and
   glides to the landing.
4. Air hops for her gem over the ice and walks into the far hall. Earth hops off her head.
5. Water steps off her pad. The breeze starts; Air rides it up, walks the mist corridor west and
   drops back into the pocket. (Fire jumps for his gem up the chimney while he waits.)
6. Water steps back onto her pad: the landing freezes again before the ice from step 1 has thawed.
7. Earth steps onto the scale (and jumps for his gem): the nook door opens and stays open.
8. Fire comes out of the niche, Air climbs onto him and he carries her back in. She starts the clock
   again. **The second clock run:** she hops off, Fire comes out after her, climbs onto her head in
   the pocket, and they fly.
9. In the far hall Fire jumps off Air's head over Earth and walks into the nook; Air follows. Earth
   steps off the scale into his door and Water into hers.

Solved in 26.3 s, par 55 s (2x, rounded up).

## Why each player is needed

- **Fire** is the only one who can stand in the lava niche, and the clock can only be reached from
  a head in that niche. Without him the lip door never opens.
- **Air** is the only one who can work the clock (a turbine) and the only one who can cross the
  chasm (a ten-tile glide), carrying one rider.
- **Water** is the only one who can freeze the landing; without her every flight lands in water.
- **Earth** has to fly too, and his weight is what holds the scale for the exit nook (a heavy plate:
  nobody else can open it).

## The insight

The ladder can't be the first passenger, because the next flight needs him under the clock again.
So Fire, who is right there under Air when the clock starts, has to stay behind and fly last, and
the last flight is the turnover: Air climbs Fire to start the clock, then Fire climbs Air to beat it.
Earth, the heavy one who looks like the natural ladder, flies first. Water's pad gives the landing
and takes away the wind home, so she has to step off it for every return and back on for every
arrival.

## Likely failures and how players recover

- **Fire flies first** (the obvious plan: he is standing under Air when the clock starts). The next
  press has no ladder. Fire drops through the hatch in the far hall's floor, walks home through the
  lava tunnel and rides the gale up beside the niche. Costs about 15 s. (`recovery.mjs`, case 1.)
- **Both riders at once:** Fire climbs onto Earth on Air's head. The tunnel scrapes the top rider off
  and the flight leaves with one. (Shortcut 1.)
- **Air dawdles and the clock runs out** in front of her: Fire carries her into the niche again and
  she restarts it. (`recovery.mjs`, case 3.)
- **Air scouts alone:** she lands on the ice, and Water steps off to let the breeze take her home.
  (`recovery.mjs`, case 4.)
- **A missed glide** (walking off the lip, or not holding the glide) falls into the sludge. It is
  the level's only death; the checkpoint in the pocket (and every spawn) is on the near side, so in
  checkpoint mode the faller comes back right where the flight starts and nothing else has moved.
  (`recovery.mjs`, case 2.)
- **Water steps off before a landing:** the glider sees open water below. Air can wait on the lip
  as long as the clock lasts; the ice comes back the instant Water steps back on.
- Nothing in the level can be used up: the clock can be started again, the pad stood on again, the
  breeze always runs while the pad is empty, and Fire always has his own way back.

## The timed windows (motor)

Both precision moments are a clock run: 320 ticks from Air leaving the clock until the lip door
shuts. Measured by delaying the flight after the rider is aboard, which is the latest natural place
to wait (everyone else is already in position before the press):

- **Earth's flight:** still makes it with 170 ticks of delay (fails at 210): a window of about
  2.8–3.4 s.
- **Fire's flight:** still makes it with 150 ticks of delay (fails at 190): about 2.5–3.1 s. It is
  the tighter one because Fire has to come out of the niche, past the gale, after the press.

The landing is the five-tile pool; a jumped glide held all the way comes down at about x=28, with
the bank at x=25 and the pool running on to x=29 (a doorway two tiles high, at floor level, is the
only way past it). The lip is one tile and the jump can be made anywhere on
it, once Air and her rider are out from under the tunnel roof. No other move is timed.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails, for this reason:

1. **Both riders on one flight.** The tunnel to the lip is two tiles high and the lip is a single
   tile, so no stack of three ever stands outside the tunnel: the top rider is scraped off.
2. **Earth as the ladder.** Earth carries Air to the tile beside the niche; she cannot jump there
   (two-tile hall, six pixels of headroom) and cannot step into the chimney without falling into the
   lava. Nobody but Fire stands in the niche.
3. **The lip door held open by a head.** The `?` note: whoever stands under the door blocks the
   one-wide tunnel, nobody can hop over them in two tiles of headroom, and the lip beyond is one
   tile with the chasm under it, so the holder has nowhere to step aside to.
4. **Thrown up from the chasm.** A three-high throw from a lava floor (Fire, Air, Earth) was measured
   to reach the landing (Earth's feet to row 9.4), so the chasm floor is sludge: nobody stands down
   there at all. Fire's own way back is a separate one-tile lava tunnel, where nobody stands on
   anybody and nobody throws anybody. A boost from a lava floor topped out two rows short anyway.

Others considered: riders carried up the breeze are scraped off by the one-tile corridor, and its
mist floor kills anyone but Air; climbers from the pocket into the corridor's drop shaft find only
mist; the gale only lifts, so Fire cannot go down it to reach the lava tunnel from the near side,
and the hatch at the far end is seven tiles above the tunnel; the scale's door is held open by a
head only after Earth has opened it, which skips nothing. The `check` heuristic for the nook door
does not fire: the door's column is rock to the top.

## Length

Under 30 s (26.3 s). The further phase tried was a **third flight**: Water ferried across as well,
with her pad moved to the far side, so that the last flight had to bring her too. It was the same
clock run a third time with nobody's job changing, which is repetition, not puzzle, and it took
away the reason Water's pad stills the wind (she would never need to step off for a return that
nobody makes after hers). An earlier draft that ended with Earth breaking a cracked floor into an
exit vault was cut for having a second element barrier.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (`l33_ferryman`): a one-seat gondola that has to be sent
back and forth while switches hold it. Here the ferry is a player, and the question is not who
holds the switches but who can be the ladder: the clock is reachable only from one player's head,
so that player is pinned to the last flight. Nothing in the campaign makes a ladder fly last, and
the freezer who has to stand for every landing and step off for every return is new. In this repo,
`turnover` (2p, Earth + Air) has the ladder-then-passenger turnover; the four-player version adds
the one-seat order (somebody has to fly before the ladder), the freezer and Fire's way home.

The novelty check's warnings compare core tags that share the words "only", "ladder", "last" and
"ferry" with Mud and Moat, Moorings and Stone Ferry. None of them has a ladder pinned under a clock
and a one-seat glide: Mud and Moat's ladder is thrown, Moorings' last ladder is a thaw puzzle, and
Stone Ferry carries a stone downhill.

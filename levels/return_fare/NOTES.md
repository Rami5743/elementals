# Return Fare — notes

**Introduces:** a ferry that only flies downhill. Air is the only way over the chasm, it carries one
passenger at a time, and every glide ends at the bottom of the far side, so after each crossing Air
has to be *sent home* before it can fetch anyone else. The crossing is paid for at both ends by two
different elements: Water holds the landing from the near cliff, Fire sends the ferry back from the
far bank. Who flies first and who flies last follows from that, and the last flight is a race
against a thaw the passenger starts herself.

Group: Fire + Water + Air. Motor challenge: **on** (one moment: Water's flight, about 4.7 s of
work inside a 7 s thaw).

## The layout

- **The near cliff** (x 1-11, floor row 9). Under a low roof (three tiles, so nobody boosts up to
  the walkway): Water's freeze pad (x1), the hatch of Water's stair (x2), a lava trench with a plate
  (x3), the boarding spot (x6), a mist tile at the foot of Air's drop shaft (x7, only Air can stand
  on it), and the launch strip (x8-11) under a **two-tile roof**: Air with one rider fits, a tower of
  two riders is scraped off.
- **The chasm** (x 12-22): eleven tiles of open air over a lake of water. The lake runs back under
  the cliff as a one-tile tunnel to Water's stair (one-way ledges at x2), so the lake is Water's
  private road back up, and nobody else's.
- **The landing box** (x 23-26): a four-tile pool (`landing`, frozen while Water is on her pad and
  for 420 ticks after), walled on the right up to the walkway, so every glide from the cliff ends
  against the wall and drops onto the pool. The only way out is a one-tile tunnel through the wall
  with a one-tile `hatch` in it, **shut while anybody stands in a lava trench**.
- **The far bank** (x 29-38): the exits, Fire's gem high above Air's exit, a second lava trench with
  a plate (x37), and the `breeze` (0.9, Air only) up the far wall to the **walkway**: a strip of
  mist along row 2 that only Air can walk, back over the chasm to Air's drop shaft. Both trench
  plates drive the breeze and the hatch.

## The intended solution

1. **Bring the ferry home.** Air starts stranded on the far bank. Fire steps into the near trench:
   the breeze blows, Air rides it up, walks the mist walkway home and drops down its shaft. Air's
   gem is in the far top corner, just out of the breeze.
2. **Fire flies first.** Water stands on her pad (the landing is ice). Fire leaves the trench (the
   hatch opens), climbs onto Air at the boarding spot, and Air walks off the launch with him and
   glides into the landing box.
3. Air backs off the wall, Fire steps off its head and through the tunnel; Air follows. **Fire's
   gem**: Air stands still under it and Fire jumps from Air's head; the ferry is a ladder too, but
   only until it goes home.
4. **Fire sends the ferry back.** Fire stands in the far trench: the breeze blows (and the hatch
   shuts behind them). Air rides up, walks the walkway home and drops onto the cliff.
5. Meanwhile **Water is free**, because nobody is on the ice any more: she drops down her stair,
   wades the lake for her gem and climbs back. The landing thaws while she is away, so she has to
   stand on the pad again to make it.
6. **Fire gives up his post.** Once Air is on the walkway, Fire steps out of the lava (the breeze
   is no longer needed) to open the hatch, and goes to his exit.
7. **Water flies last.** She steps off the pad (the thaw starts), hops the empty near trench,
   climbs onto Air, and Air glides her over and lands on the ice before it melts. Air ducks straight
   into the tunnel, which scrapes Water off onto the pool (her own water, ice or not), and both go
   home.

## Why each player is needed

- **Air** is the only thing that crosses the chasm: eleven tiles, the far side walled off up to the
  roof, and the walkway made of mist.
- **Water** is the only one who can make the landing: the pool is water, lethal to Air and Fire
  unless frozen, and only she works the pad. She can also never be the first passenger, because
  then nobody holds the landing for the one after her.
- **Fire** is the only one who can send the ferry home: the breeze blows only while a plate over
  lava is pressed, and only Fire can stand in lava.

## The insight

The ferry costs a fare at both ends, and the two ends are paid by different people. Whoever goes
first must be able to send Air back from the far side (Fire); whoever goes last must be the one
who was holding the landing (Water), so she has to fly with nobody holding it, on the time the ice
gives her after she steps off. And the same trench that sends the ferry home locks the landing's
way out, so Fire's post, which feels like the safe thing to keep holding, has to be abandoned
before the last flight lands.

## Likely failures and how players recover

- **Water flies first** (plausible: "Fire keeps the breeze going from the near trench, so Air can
  come back"). It works for her, but then Fire's flight lands on open water with nobody on the pad.
  Recovery before anyone dies: Water wades back through the lake and up her stair, and Fire's near
  trench brings Air home again. (Shortcut script 2 plays the plan out: Air dies on Fire's landing.)
- **Air carries both at once.** The plateau roof is too low to build the tower, and the launch roof
  is two tiles: a second rider is scraped off over the mist tile. (Shortcut script 1.)
- **Water takes too long on the last flight.** The pool's thaw is visible; 420 ticks against about
  285 of scripted work (more than two seconds of slack). If she sees it is too late before take-off
  she goes back to the pad and tries again; a launch after the thaw costs the run.
- **Fire keeps standing in the far lava** through the last flight: the hatch stays shut and Air is
  caught on the thawing ice. The hint and the sign say what the lava does.
- **Fire leaves the far lava too early**, before Air has reached the walkway: Air drops back to the
  far bank; Fire steps in again.
- **Air glides short** of the landing box: into the lake. The box is four tiles wide and the wall
  catches any glide that would overshoot.

## Shortcuts that were closed

- **Both passengers in one flight**: low plateau roof (no tower), two-tile launch roof. Scripted.
- **Water first, Fire holding the breeze from the near trench**: fails on Fire's landing. Scripted.
- **Boosting up to the walkway** (to walk to the far side on top): the plateau roof is three tiles
  everywhere except Air's drop shaft, whose foot is a mist tile only Air can stand on, and the
  walkway is mist, so even a passenger who got up there could not walk it.
- **Gliding past the pool onto the far bank**: the wall of the landing box reaches the walkway.
- **Water wading to the far side**: the far cliff is five tiles above the lake.
- **Holding the landing with the breeze plate / breeze with the pad**: each plate sits over its
  owner's liquid (lava) and the pad answers only to Water.
- `check` warns about nothing; the hatch is wired to plates far from it.

## Kinship with the campaign

Nearest is **Updraft** (`l09_updraft`), which has the same glide and breezes: there Air rides and
glides to get itself somewhere. Here the glide is a ferry, and the level is about what a downhill
ferry costs: it strands itself after every trip, so the passengers' order is decided by who can send
it back and who must hold the landing, not by who can fly.

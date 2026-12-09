# Moorings — notes

**Introduces:** a stone that only moves on Water's ice and is moored by the thaw wherever it was
left, so that, floating in her lake, it holds a plate through the thaw that no body can hold, and is
a step in the water that only Water can wade out to.

Four players (Fire, Water, Earth, Air), motor challenge **off**: nothing is timed (the lake stays
ice for 15 s after Water steps off her pad, and she can always freeze it again), no gap anybody has
to jump is wider than a tile, and the only jumps over liquid are Air's, onto a wide grating.

Measured before building (probe in the session scratchpad): Earth pushes a boulder along a frozen
pool; when the pool thaws the boulder stays exactly where it was, floating, and a heavy plate hung
over it stays pressed.

## The map

- **West bank** (x1–4): everyone starts here behind a one-tile **curb** (x5), so nobody walks into
  the lake by accident. Air's lever is not here: it is across the lake.
- **The lake** (x6–21): Water's water, one pool, frozen while Water stands on her **pad**.
- **The shelf**: a one-way grating at row 16 from x10 to x23, over the lake. Water's **pad** is at
  its west end (x11), the **lever** at its east end (x22). From the lake's surface
  it is three tiles up: nobody reaches it from the ice, and only Air from the curb. Anything one tile
  high standing under it (the stone, a head) is a step up through it.
- **The bridge** (x6–9, row 12): a latched drawbridge holding **the stone** at its end, over the
  water at x9, beside the shelf. The lever opens it.
- **The floe** (x14, under a rock lintel: a one-tile crawl): an ice block on the lake that stops the
  stone (and anyone walking) until Fire melts it.
- **The mark** (x17): a heavy plate over the lake, under the shelf. It opens **the gate** (x30, the
  way into the exit room on the gallery) and closes **the sill** (the floor tile under the gate,
  an inverted door): with nothing heavy on the mark the gate is shut and the floor under it is a hole.
- **East floor** (x22–27, rock) and **the gallery** (row 16 from x28; its lip at x27 is a grating):
  three tiles above the floor. Air jumps it alone; everybody else needs a step (a head, the stone).
- Water's door is down on the east floor, in the corridor under the gallery; the other three doors
  are in the exit room behind the gate.

## The intended solution

1. **Air** jumps onto the curb and glides over the lake onto the shelf, walks to its east end and
   throws the lever. The bridge opens and the stone drops into the lake at x9, beside the shelf.
2. **Water** wades out, climbs the floating stone and goes up through the shelf onto her pad. The
   lake freezes. (She can take her gem, over the shelf, without stepping off for long.)
3. **Fire** crosses the ice and melts the floe in the crawl.
4. **Earth** crosses the ice and pushes the stone east, under the shelf, onto the mark. The gate
   opens. This takes the stone out from under Water: she cannot come down and climb back now, and
   does not need to.
5. Fire and Earth walk on to the east floor. **Earth** stands under the gallery's lip; **Fire**
   climbs onto his head and up. Air jumps up by herself.
6. **Water** leaves her pad (the ice will go in 15 s: nobody is on it), comes down onto the east
   floor and stands under the lip. **Earth** climbs onto her head and up. Water stays below.
7. The thaw moors the stone on the mark: the gate stays open for good. Fire, Earth and Air go in;
   Water walks into her door in the corridor.

Recorded solution: 21.8 s with all four gems.

## Why each player is needed

- **Air** is the only one who can cross the thawed lake (by the shelf) and so the only one who can
  reach the lever: without her the stone never falls and Water never reaches her pad.
- **Water** is the only one who can wade to the stone where it fell and so reach the pad: without
  her there is no ice, and without ice nobody else crosses and the stone never moves. At the end she
  is also the only one who stays below, so she is the last step up for whoever is left.
- **Fire** melts the floe; with it in place the stone cannot get past x13 and the mark is out of
  reach.
- **Earth** is the only one who can push the stone. He is also the reason the stone is needed on the
  mark at all: he can hold the mark himself while the lake is ice, but he has to come off before it
  thaws and climb up after the others, and the gate shuts the moment he leaves it.

## The insight

The thaw is not the danger; it is the lock. A stone left on the lake when it thaws stays there for
good, holding the mark, while every body has to be off the ice by then. So the stone has to be on the
mark before the ice goes, and the ice has to go with nobody left on it: Water gives up her pad last,
after the others are on the far floor, and goes to be the last step up rather than staying on the
pad she worked to reach.

The counter-intuitive step is 4: Earth pushes away the very stone that got Water to her pad. It
feels like stranding her, and it is the right move, because she never needs to go back up (and if
she does, a stone moored anywhere under the shelf is still her step: see below).

## Likely failures and how players recover

- **The stone is used as the step at the foot of the gallery** (it is the obvious ladder): everyone
  gets up, and the gate is shut. Water can still refreeze (the stone is on rock, so Earth can push it
  back under the shelf for her to climb), and Earth pushes it back onto the mark. Costs a minute.
  Proved to fail as a shortcut (second shortcut in solution.mjs).
- **Earth holds the mark himself** while the others go up and someone waits in the gateway to hold
  the gate on their head: when Earth steps off, the gate shuts and the sill under it drops away, so
  the holder falls into the corridor below (harmless: it is Water's floor). Proved to fail (first
  shortcut).
- **Water steps off her pad too early**, with the stone half-way to the mark. The stone is moored
  where the thaw finds it, under the shelf; Water wades out, climbs it and goes back up to her pad.
  Played and won in `recovery.mjs` (case 2). Anyone still on the ice when it thaws dies: the ice lasts
  15 s after she steps off, which is long enough to walk off the whole lake from anywhere.
- **Water goes into her door before being Earth's step**: Earth is left on the floor. Her door is on
  the same floor; she walks back out. Played and won in `recovery.mjs` (case 1).
- **Earth pushes the stone past the mark**, on to the rock: the gate shuts again. The rock east of the
  lake has open sky; he hops over the stone and pushes it back while the lake is still ice (Water is
  still on her pad, since he is not yet off the lake). Played and won in `recovery.mjs` (case 3).
- **Fire and Earth stack up on each other without Water**: Fire gets up from Earth's head, Earth has
  nobody. Water comes to the lip when she leaves her pad.

## Shortcuts that were closed

- *Hold the mark with Earth and the gate with a head*: the sill (an inverted door under the gate,
  wired to the mark) opens as the gate closes, so nobody can stand in the gateway. Shortcut 1.
- *Stone as everybody's step*: the gate needs the stone on the mark. Shortcut 2.
- *Reach the pad without the stone*: the shelf is three tiles above the water; Water jumps 2.7. Air
  can reach it but has no use for the pad. Nobody else can stand on the thawed lake to be her step.
- *Reach the gallery from the shelf*: the shelf ends at x23, the gallery's lip is at x27, both at
  the same height: four tiles, wider than anyone but Air jumps. Fire on the shelf (possible from a
  head on the ice) can jump three tiles at most.
- *Hop over the stone into the lake from the curb*: the stone falls four tiles from the curb, wider
  than Fire's or Earth's longest jump.
- **check's "!" warnings about the floe** ("water can jump over ice floe"): the floe is under a
  one-tile lintel, so nobody walks or hops past it on the ice; what the warning sees is the open
  column above the shelf. Nobody needs to get past it but the stone, and the stone cannot jump: its
  job is to stop the stone, and it does.
- **check's "?" note on the gate**: answered by the sill (shortcut 1 proves it).

## Kinship with the campaign

Nearest is **Keystone** (`l42_keystone`), a boulder passed across the map with Earth not touching
it, and **Last Shift** (`l65_last_shift`), a boulder delivered onto plates. In both the stone is moved
by machines or hands and sits where it is put. Here the stone moves only while Water's lake is ice
and is fixed by the thaw, so where it ends up is decided by *when* Water lets go of her pad, and the
same float is her only step up in her own water. Freezing a pool for others to cross is the
campaign's (Convergence and others); freezing it so that a stone can be moved, and thawing it so that
it cannot, is not.

The novelty check flags the core tag as close to Seat Warmer's (Water lending seats on ice and
crossing last) and Stone Ferry's (a stone as a boat). Seat Warmer's ice is a seat for bodies, held
only while it lasts; here the point is what outlasts the ice. Stone Ferry's stone carries a rider
over sludge; here nobody rides it, it is a key and a step that the thaw fixes in place.

## What I tried first

The first design made Water the base of a two-high tower on the moored stone at the foot of the
gallery (gallery four tiles up), so that the stone was needed both as her pier to the pad and as the
tower's foot. It failed because Water and Air standing on each other on the floor are as tall as the
stone and Water, so the stone was never needed at the end. The mark under the shelf replaced it.

## Weak spots

- The solve is short: 21.8 s recorded. The puzzle has three states (stone hanging, stone in the
  water and lake frozen, stone moored on the mark) but only one machine interaction at its heart.
- Fire's job (melting the floe) is a single element barrier; Air's (the lever) is a switch reached
  by her glide over the lake. Both are necessary but neither is where the thinking is.

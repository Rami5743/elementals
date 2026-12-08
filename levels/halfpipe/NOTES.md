# Halfpipe

**Introduces:** a rolling stone in a valley comes back. Sent down into the halfpipe it crosses the
bottom, climbs about a tile up the far slope and rolls back down, so it stays on the far side only
against somebody who followed it in and is *below* it when it turns (`halfpipe-catch-from-behind`).

Groups: Fire + Water + Earth + Air. Motor challenge: on (one beat: standing in the right place under the lip to take the stone on your head).

## The intended solution

1. **Fire goes in first, by the back door.** The lip at the top of the halfpipe is a tile of
   sludge four tiles above its floor, so nobody walks down into it from the start floor, and
   nobody (Air's 3.75-tile jump included) ever climbs back out over it. Fire drops through the
   grating over the lift shaft (`=` at x=5), hops up into the one-tile canal at the bottom and walks
   along it, over the stone lying in the bottom of the halfpipe, to the foot of the far slope.
2. **Earth runs the belt** (the lever a step down the slope, x=10). The whole floor of the
   halfpipe and the canal is a belt: it carries the stone into the canal and drops it into the lift
   at the bottom of the shaft. Earth turns it off again. (Anyone standing on the belt while it runs
   is carried into the shaft too: that is why Fire waits on the far slope's foot.)
3. **Air spins the turbine** over the grating. The lift climbs (slowly, about 4.5 s) and the stone
   is left on the grating, up on the start floor, when the lift goes back down. A gate in the canal
   is shut whenever the lift is away from the bottom (see below), so spinning the turbine early does
   no harm: the stone waits at the gate until the lift is back.
4. **Water stands on her freeze pad**, so the pool between the grating and the edge is ice;
   **Earth pushes the stone** over it and over the edge. Fire is waiting in the canal mouth, right
   under the sludge lip, out of the stone's path; he takes his gem from the canal while he waits.
5. **The catch.** The stone flies off the sludge lip and drops four tiles. Fire, standing just out
   of the canal mouth under the lip (anywhere from x 12.8 to 13.6, a band about as wide as he is),
   takes it on his head: a stone falling on a player stays there. Fire then walks right, whenever he
   likes, into the far tunnel. Its roof scrapes the stone off onto the slope, over the heavy plate,
   and it rolls back against Fire and stops, uphill of him, for good. The plate draws the 10-tile
   drawbridge across the top of the halfpipe (about 1.6 s to close).
6. **Earth and Water climb to the top floor and cross the drawbridge** to their doors (each with
   a gem: Water's under the roof, a jump; Earth's at the far end). Air takes her gem on the top
   floor meanwhile and comes back down to the turbine.
7. **Fire lets go** only when Earth and Water are home: the stone rolls back down, the bridge goes.
   Fire walks back along the canal and drops into the shaft; **Air spins the turbine again** and the
   lift brings Fire up. Fire and Air walk into their doors on the start floor.

Solution: 43.8 s (par 75 s); it spins the turbine early on purpose, so it includes one wasted lift
trip (the straight run, spinning only once the stone is in the lift, is about 35 s).

**The catch window, measured** (probe sweeping Fire's start tick, stone pushed over at the same
moment every time, `t = 0` = the stone coming off the lip):
- Standing under the lip (x 12.8–13.6) and walking right at any moment from **+0.6 s to at least
  +10 s** (the whole sweep) catches it: there is no time pressure once the stone is on your head.
  Standing at x 12.6 or 13.8 instead, it misses your head and the attempt fails. Missing is
  retried through the belt and the lift.
- The other way, chasing it from the canal mouth (x 11) as it comes off the lip and getting below
  it on the far slope, also works but only if you start within about 0.1 s. People should not
  have to do that, and the hints point at standing under the lip.

## Why each player is needed

- **Earth** is the only one who can push the stone: off the grating and over the edge.
- **Water** is the only one who can freeze the pool between the grating and the edge; without it
  Earth would have to walk into her water to push.
- **Air** is the only one who can spin the turbine that drives the lift, and the lift is needed
  twice: to bring the stone up out of the halfpipe, and to bring the catcher up at the end.
- **Fire** is the catcher, and that is forced by where the doors are, not by his element: the
  catcher is stuck under the stone until the others are across, and after that the bridge is gone,
  so the catcher must be somebody whose door is on the start side and who can be lifted out by
  someone else. Water's and Earth's doors are across the halfpipe; Air cannot be both the catcher in
  the bottom and the one at the turbine who lifts the catcher out (and nobody climbs out over the
  sludge lip, four tiles up). Anyone can hop the lip *into* the halfpipe, but whoever catches there
  without a door on the start side, or without Air at the turbine, is stranded. That leaves Fire. (This is the one place where two roles could be swapped if the
  doors were: Fire and Water both run 3.2 and neither uses an element power here.)

## The insight

The stone does not stay where you send it. Everybody's first idea is to stand on the far slope
and wait for it; it stops against you, and rolls straight back down. A stone stops for good only
against somebody *downhill* of it. The way to be downhill of it on the far slope is to bring it
there yourself: let it fall on your head under the lip, carry it into the far tunnel, and let the
tunnel take it off you, so it rolls back against you.

## Likely failures and how players recover

- **Waiting on the far slope** (the plausible wrong plan): the stone turns on you and settles in
  the bottom. Recovery: run the belt; the stone rides the canal into the lift; Air lifts it; push
  again. Costs about 15 s. Scripted as a shortcut that must fail.
- **Standing in the wrong place under the lip**: the stone lands beside the catcher instead of on
  them, runs on, turns on the far slope and settles in the bottom, on the belt. Same recovery.
- **Earth stands on the plates himself** (he can get in by the shaft): the bridge closes and
  Water and Air could cross, but Earth is now stuck in the halfpipe with his door on the far side
  and nobody to catch for him. Scripted as a shortcut that must fail.
- **Standing on the belt while it runs**: you are carried into the shaft; Air's turbine lifts you
  out. If the stone comes to rest on your head in the shaft, walk into the one-tile pocket under the
  ledge by the freeze pad to scrape it off (the computer partners suggest a restart instead).
- **Falling into the shaft, walking onto the thawed pool**: the shaft is always recoverable with
  the turbine; the pool kills only whoever walks into it unfrozen (it is in plain sight).
- **Letting go too early**: the bridge opens under whoever is on it. They fall into the halfpipe
  (onto the belt floor, never sludge) and come out by the canal and the lift; the stone has to be
  sent round again.

## Shortcuts that were closed

- *Jumping the gap at the top*: there is one tile of headroom over the whole span, so nobody can
  jump or glide across; the only crossing is the drawbridge.
- *Climbing out of the halfpipe over the lip*: the lip is sludge, four tiles above the floor, past
  every jump (Air's is 3.75). Hopping over it *into* the halfpipe is allowed and changes nothing: the
  only way out is the canal and the lift, which needs Air at the turbine. So an Air or Water or Earth
  catcher is stranded, and the catch is Fire's.
- *Holding the plates with a body*: they are heavy plates, so only the stone or Earth. Earth on the
  plates strands Earth (shortcut script).
- *Waiting in front of the stone*: shortcut script; the stone turns on whoever is above it.
- *Water as the catcher*: shortcut script. She can hop the lip in and hold the stone, Earth crosses,
  but her door is across the halfpipe and the bridge goes when she lets go: stranded.
- *Air as the catcher*: shortcut script. She can hop the lip in, but nobody climbs out over it
  (the script tries, and dies on the sludge), and the only other way out is the lift that only her
  own turbine drives: stranded.
- `check` reports no "?" gates: the drawbridge is a wide door and cannot be held up by a head.

## The canal gate: the stone never drops into the shaft while the lift is away

The trap this fixes: the lift never crushes, it stops on whatever is under it. If Air spun the
turbine while the stone was still on the belt, the lift went up empty, the stone dropped into the
shaft under it, and the lift came back down onto the stone and pushed it through the shaft floor.
The stone was lost, and the level had to be restarted.

Now a one-tile **gate stands in the canal** (x=8, between Fire's gem and the belt), and it is open
only while the lift is parked at the bottom. Plates don't sense a lift platform, so the gate reads
a **twin lift**: a second lift sealed in the rock at x=2, wired to the same turbine, as long and as
fast as the real one, so it is always exactly where the real one is. A box rides it. At the bottom
the box sits on a plate, and that plate holds the gate open. As soon as the lift leaves the bottom
(8 px), the box is off the plate and the gate drops (in about 8 ticks). It opens again only when
both lifts are back down. The stone, the belt, and anyone riding the belt are held at the gate the
whole time the lift is away, and roll on into the lift when it returns. Players can see the twin:
it reads as the lift's counterweight gauge.

This covers every way the lift can be away: an early spin with the lift empty, a player riding it
up (someone carried into the shaft by the belt), and the empty trip back down after a rider steps
off at the top, which takes as long as the climb. The recorded solution spins the turbine early
on purpose. Air's first step spins it as soon as the belt runs. Her second step waits for the empty
lift to come back, and **throws if the stone is ever in the shaft while the lift is more than 8 px
off the bottom**. In the recording the stone reaches the shut gate about 2 s after the spin,
waits there about 9 s, and rolls into the lift 2 s after the lift is back down. The level
finishes in 43.8 s. The trace is `node kit.mjs check halfpipe --trace 30 --ents
canalgate,lift,twin,stone`.

The one moment the gate cannot help: if the lift leaves exactly while the stone is under the gate,
the gate comes down on the stone instead of in front of it. For that, someone must already be
riding the lift and Air must touch the turbine within the half second the stone takes to
pass under the gate.

## Kinship with the campaign

The nearest campaign levels are those built on rolling boulders (Avalanche, Last Shift) and the
repo's stone-held-from-below family: there a body standing in the stone's path stops it where it
is. Here the stone is never stopped on its way out at all: it has to be let run, and caught on its
way *back*, from behind, after it has turned on the far slope. Nothing in the campaign uses the fact
that a rolling stone climbs a facing slope and comes back.

## Novelty

`halfpipe-catch-from-behind` is new to the vocabulary (`PASS (invented)`), with `belt-cargo` (the
belt that carries the stone back to the lift) and `twist-stranding` (the catcher is stuck under the
stone until the others are across, and comes out the long way).

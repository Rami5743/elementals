# Sentry Box: design notes

**Introduces:** a counterweight you push out of your own cage. The rope's cage and its pan hang side
by side, flush with one floor, so the heavy player can stand in the cage and push the stone across
onto the pan beside it: the moment it leaves his cage, the rope carries him up. Nobody else can ever
send Earth up, so he sends himself, last.

Group: Fire + Water + Earth. Motor challenge: off. Nothing runs on a clock: the rope moves at
1.5 px a tick and waits for whoever is on it, the gate is held by two bodies standing still, the pool
stays frozen while Water stands on a pad (and ten seconds after), and no jump is wider than two
tiles or higher than two.

## The map

- **The hall** (row 12 floor, three tiles high): the stone at x 12 behind the **gate** (x 16), the
  spawn, Water's **hall freeze pad** (x 20), the **cage** (x 22-23, the rope's first platform, which
  runs up an eight-tile shaft to the summit) and right beside it the **pan** (x 24-25, the second
  platform), flush with the same floor. Rock at x 26: the hall ends at the pan.
- **The pit** under the hall (rows 17-19): the pan's bottom stop on a grating at x 24-25, a three-tile
  **pool** at x 20-22, and **Earth's ledges** at x 18, a column of gratings back up to the hall.
- **The summit** (rows 1-3): the three exits at x 25-27, **Fire's post** (a plate over a lava pocket
  at x 20), **Water's post** (a plate over a water pocket at x 37) and Water's **top freeze pad**
  (x 33). Both posts must be held to open the gate. The two pockets are one element's floor each, so
  only Fire can hold the one and only Water the other.
- **The rope:** cage ½ of its own, pan nothing. Earth (2) on the pan outweighs the cage with one light
  player in it (1½) but not with both (2½). The stone (3) outweighs the cage with Earth in it (2½).
- **The old ballast:** at the start a second stone sits on the pan at the bottom of the pit, so the
  cage is parked at the summit, empty.
- Gems: Earth's on top of the ballast's resting place at the pit's east end, Fire's above his post,
  Water's on the summit a step from her post.

## The intended solution

1. **Water stands on the hall pad**: the pit pool freezes.
2. **Earth drops into the hole the pan left** and lands beside the ballast. He pushes it east off the
   pan, all the way to the pit's east wall, and hops onto it for his gem. The empty cage comes down
   from the summit and the pan comes up to the hall. Earth walks back over the ice and climbs the
   ledges at x 18 to the hall.
3. **Water steps into the cage; Earth hops over her onto the pan.** Earth (2) outweighs the cage with
   Water (1½): Water rises to the summit, Earth sinks into the pit. Water takes her gem and stands on
   the top pad, so the pool stays frozen.
4. Earth crosses the ice and climbs out (stepping off the pan sent the empty cage back down).
5. **Fire steps into the cage; Earth onto the pan again.** Fire rises, takes his gem and stands on
   his post in the lava. Earth climbs out of the pit a second time (Water still on the top pad).
6. **Water moves from the pad to her post.** With both posts held, the gate opens.
7. **Earth hops over the stone, walks it east through the gate into the cage and pushes it on, across
   onto the pan.** Cage and stone together stay put; the instant the stone is on the pan, the pan (3)
   outweighs the cage with Earth in it (2½), and the cage carries Earth to the summit.
8. Everyone walks into their door.

About 35 seconds scripted. Par is 70 s (twice the solution, rounded up).

## Why each player is needed

- **Earth** is the only weight the rope answers to for a light rider, the only one who can move a
  stone (the ballast off the pan, the last stone onto it), and the only one who goes down into the pit
  and climbs out of it.
- **Water** is the only one who can freeze the pit pool, and Earth crosses it three times; she holds
  it first from the hall pad and later from the summit pad. Her post stands in a water pocket nobody
  else can stand in.
- **Fire** holds the other post, in a lava pocket nobody else can stand in. Without both posts the
  stone never gets out from behind the gate, so Earth never leaves the hall.

Swap Fire and Water in your head and the pockets, the pads and the pool all say no.

## The insight

The rope only ever lifts the lighter side, and each ride needs somebody to stay below. Earth can be
that somebody for each light player in turn, but nobody can be it for Earth: Fire and Water together
weigh no more than he does, and neither of them can move the stone. So the last ride has to be one
the rider starts himself. The trick is that the pan is not out of reach: it hangs right beside the
cage, and the stone can be walked into the cage and pushed straight on across onto the pan. The cage
does not move while the stone is in it with Earth; it moves the moment the stone has left.

The interlock: every ride Earth gives strands him at the bottom of the pit, behind a pool he can only
cross on Water's ice, so each favour he does costs a climb that someone else has to make possible,
and the stone that finally frees him stays locked away until both partners are where they no longer
need him.

The second, smaller turn is at the start: the cage you need is parked up top because the rope is
already loaded. Before anything can go up, the old weight has to come off, from below.

## Likely failures and how players recover

- **Both light players get into the cage together** and Earth onto the pan: nothing moves (2 against
  2½). They learn the arithmetic; one steps out.
- **Earth tries to use the stone first** (to send the two light players up together): the stone is
  behind the gate, and the gate only opens for two bodies on the summit posts, so it cannot happen.
  Even if it could, the stone only reaches the pan through the cage, and two partners standing in the
  cage leave it no way through.
- **Earth steps onto the pan before his partner is in the cage:** the pan sinks at once with Earth on
  it and the empty cage goes up. He steps off in the pit, the cage comes back down, he climbs out and
  tries again.
- **Earth steps off the pan before the rider has stepped out at the top:** the cage brings the rider
  back down. Ride again.
- **Earth climbs down into the pit with nobody on a freeze pad:** he waits at the pool until Water
  stands on either pad (one in the hall, one at the summit, so whichever side she is on, she can).
- **A light player falls into the pit** through the pan's hole: Water walks her own pool; Fire waits
  for the ice and climbs Earth's ledges.
- **A partner steps off a post while Earth is pushing the stone through the gate:** the gate comes down
  onto the stone or onto Earth and rests there; nothing is lost, the partner steps back on.
- **Fire goes up first instead of Water:** that also works: Water holds the hall pad for Earth's climb,
  then rides, then holds the summit pad.

No state is unwinnable: the ballast is never needed again, the stone can only be used for the ride it
is meant for, and every way into the pit has a way out over ice that either pad provides.

## Shortcuts that were closed

- **Both light players ride on Earth's weight.** 2 against ½ + 1 + 1: the rope does not move. Scripted
  as a shortcut (Fire on Water's head in the cage, Earth stepping across onto the pan).
- **Earth sends himself up first.** The gate keeps the stone away from the cage until Fire and Water
  both stand on their posts at the summit, which they can only reach on Earth's weight. Scripted as a
  shortcut: Earth cannot get past the shut gate to the stone.
- **The stone lifts a light player.** It can only reach the pan through the cage, and whoever pushes it
  through is in the cage when it arrives: that is always Earth. A light rider on Earth's head makes
  3½ against 3 and nothing moves.
- **Climbing to the summit without the rope.** The summit is eight tiles above the hall; a jump off a
  jumping partner reaches about six.
- **Water carries Earth over the pit pool on her head** instead of freezing it. That works, and costs
  the same: Water is then down in the pit doing the job the pad does. It is only possible before her
  own ride; afterwards she is at the summit and the pads are the only way.
- **The posts can't be pressed from below.** Each post plate stands over a one-tile liquid pocket with
  rock under it, not over a grating, so no head comes up through it; the pocket is what makes the post
  Fire's or Water's.
- **The `?` note on the gate** (a body can hold it open). It skips nothing: the gate only opens when
  both light players are already at the summit, so the only body below is Earth, and the only thing
  the gate guards is the stone, which only Earth pushes anyway. Holding the gate up from underneath
  would block the stone's way through, not open one.

## Kinship with the campaign, and with this repo

- **Last Aboard** (this repo, 3 players) uses the same rope arithmetic: Earth's weight sends each
  light player up, and only a stone outweighs Earth. There the stone is staged by Earth on a shelf
  above the pan and released through a gate when he steps aboard, so the heavy player can never be
  on both platforms at once. Sentry Box turns exactly that premise over: the platforms are one push
  apart, Earth loads the pan from inside his own cage, and the gate exists only to keep the stone
  from being spent before the light players are up. The opening (an old weight already on the rope,
  to be taken off from below) is new as well.
- Nearest campaign levels: **Ballast** ("for once, someone has to lift Earth": there the light
  players together are the counterweight) and **Hoist** (a boulder holds a plate and a gale lifts
  Earth). In neither does anybody push the counterweight off their own platform onto the other one,
  and here nobody can lift Earth at all except Earth.

## Novelty

`node tools/novelty.mjs sentry_box` says PASS (invented): `push-your-counterweight-off-your-own-cage`
and `old-ballast-hangs-the-cage-out-of-reach` are coined for this level. It warns that the core tag
shares words with Last Aboard, Rockfall and Light Porter; they share the words "Earth" and "stone",
and the comparison with Last Aboard is made above. I first tried a doormat built from a heavy plate
(a stone that shuts the door in its pusher's face) and dropped it as too close to Either Road's cork.

# Ford

**Introduces:** whoever stands in their own liquid is always the one underneath a stack, so the
liquid under a shelf decides who can be lifted onto it, and the owner of a pool can only be lifted
out of it once the pool is frozen and the partner can stand there as the ladder.

Water + Earth, motor challenge off: nothing is timed (the ice lasts 30 s, several times what it is
needed for) and every jump is a straight hop or a hop onto a partner's head. The idea key is new:
`wader-is-the-ladder`.

## The map

From the east: the bank where both start, with the freeze pad in an alcove behind two latched gates;
a 12-wide pool with a one-way shelf hanging 3 tiles over its middle (a heavy plate, the light
"home" plate, an Earth gem); the island; a 5-wide mud strip with a one-way shelf over its east end
(the light plate for the first gate, a Water gem); the west bank with the heavy "home" plate; and the
home pocket behind a door that wants **both** home plates at once (latched). A one-tile-high mud
tunnel runs under the pool from the island to the east bank: only Earth fits, nobody can jump in it,
and no stack fits through it.

## The intended solution

1. **Water lifts Earth.** On the east bank Earth climbs onto Water. Water wades into the pool under
   the shelf (the stack fits under it), and Earth jumps straight up through the one-way shelf: the
   heavy plate opens the second gate to the pad. Earth takes its gem and drops back through the
   shelf onto Water's head (the only safe way down: the pool kills Earth).
2. Water carries Earth under the shelf to the island. Earth steps off and Water climbs onto Earth.
3. **Earth lifts Water.** Earth wades into the mud under the mud shelf; Water jumps up through it,
   presses the plate that opens the first gate, takes its gem and drops back onto Earth's head.
4. Earth wades back to the island. Water steps off, swims the pool alone, goes through both gates
   and stands on the freeze pad (gem). The pool freezes.
5. **The twist.** Water walks back over the ice to the island and climbs onto Earth. Earth walks
   out onto the ice and stands under the pool shelf: on ice the stack can be either way up, and this
   time Water is on top. Water jumps up onto the light home plate and stays there.
6. Earth walks off the ice, over the mud to the heavy home plate on the west bank. The home door
   latches open.
7. Water drops through the shelf, crosses back to the island and waits. Earth wades back over the
   mud, Water climbs on, Earth carries Water over the mud, and both go home.

Recorded solution: 32.5 s. Par 120 s.

## Why each player is needed

- **Water** is the only one who can stand in the pool, so it is the only ladder for Earth there,
  and the only one who can work the freeze pad. Above all it is *not* Earth: the home door wants a
  heavy plate on the west bank and the plate on the pool shelf at once, Earth cannot be in both
  places, so Water has to hold the shelf plate.
- **Earth** is the only one who can stand in the mud (so it is Water's ladder to the mud shelf and
  Water's ferry home), the only one heavy enough for the two heavy plates, and, on the ice, the only
  ladder Water can have in the pool.

`check` confirms that neither can finish while the other idles in its door.

## The insight

The pool shelf is used twice by the two of you, the other way up each time. While the pool is
water, only Earth can go up there, because only Water can stand underneath. The home door needs
Earth somewhere else, so it is Water who has to be on that shelf, and Water can never be lifted out
of its own pool: nobody else can stand in it. Freezing it is not a bridge for Earth (Earth has the
tunnel and never needs one); it is footing, so that Earth can stand where Water stands and be the
ladder.

Stated in one sentence: *to be lifted out of your own pool, freeze it.*

## Likely failures and how players recover

- **Earth goes up to the home plate.** It is right there on the shelf Earth already visits, and
  stepping on it does nothing: nobody heavy is left for the bank plate. Earth comes back down onto
  Water's head and they think again. Costs a few seconds.
- **Water tries to reach the pool shelf by itself**, by jumping from the water (2.7 tiles, the shelf
  is 3) or from Earth's head on the island or the east bank (4 tiles of open water lie between). Nothing is
  lost; Water lands in its own pool.
- **The ice is used as a bridge**: Earth walks across, the ice thaws, and the pair is split with
  Water west of the mud and Earth east of the pool. Earth takes the tunnel back. Nothing is lost.
- **Dawdling on the ice.** Earth standing on the pool when the ice thaws (30 s after Water leaves
  the pad) drowns, which restarts the level; the ice can be renewed at any time because both gates
  to the pad stay open.
- **Stepping off a shelf into the wrong liquid** (Earth into the pool, Water into the mud) is death
  and a restart. The partner always can come back underneath, so there is no reason to jump.

No reachable state is unwinnable: Water can always swim anywhere east of the mud, Earth can always
reach both banks (mud and tunnel), the gates latch, and a stranded rider on a shelf only has to wait
for the partner to come underneath again.

## Shortcuts that were closed

- **Water jumps onto the pool shelf from the water.** Water's best jump is 2.69 tiles; the shelf is
  3. Scripted (`Water jumps from the pool onto the shelf (no ice)`): eight full jumps from under the
  shelf, then the rest of the solution if any had landed. Fails.
- **Water leaps for the pool shelf from Earth's head on the island.** The shelf hangs over the
  middle of the pool, with 4 tiles of open water between it and either bank. Scripted from the very edge of the island at full
  run; fails. The east bank is the same distance away.
- **Earth holds the shelf plate and somebody else the bank plate.** Water weighs 1, and the bank
  plate is heavy; and Water cannot even cross the mud to it alone.
- **A stack through the tunnel.** One tile high: a rider is scraped off and nobody can jump in it.
  It only ever helps Earth, who is never short of ways between the banks anyway.
- **Earth onto the mud shelf.** Earth jumps 2.38 tiles, and nobody can stand in the mud under it.
- **Holding a gate with a body.** Every gate latches, so there is nothing to hold.

## What I tried first

The first draft was about order: a marsh of mud and water strips in which a 2-tile roof would stop
anyone climbing onto anyone, so the stack would have to enter it the right way up. Probing showed
that both Water and Earth can climb onto each other under a 2-tile roof, and a stack needs exactly
2 tiles to pass, so no roof can freeze the order; that draft was discarded. What survived is the
rule underneath it: the liquid decides who is underneath.

## Kinship with the campaign

Nearest is **Crosswind** (l14), where a carrier's own liquid is safe for its rider, and **Riverbed**
(l16), Water and Earth each keeping the other's road open. Neither has a shelf whose ladder is
decided by the liquid, nor a freeze pad used to put Water on top. In this repo, **Wellspring**
freezes a pool from above; here the freeze exists so that the pool's own owner can be lifted out of it.

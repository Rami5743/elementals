# RESUME: liquid_brake (4p, motor off, order 387): NOT BUILT (two attempts)

No level.json yet. This folder holds the findings of the 2026-12-06 night's attempt and three probe
scripts (run them from the repo root with `node levels/liquid_brake/<probe>.mjs`). They measure
things `catalog/PHYSICS.md` does not cover.

## Design (two sentences)

A rolling stone stops in the cell just uphill of the first body standing in its path, so a run-out
striped with one-tile liquids (for example water, lava, mist after a three-tile slope) picks who can
park it where: the owner of stripe k is the only one who can stand there, and parks the stone over
stripe k-1. Heavy plates hung over liquid stripes are keys Earth can never stand in for.
Proposed idea key (not yet in tools/ideas.mjs): `liquid-picks-the-berth`.

## Measured (probes in this folder)

- `probe_stripes.mjs` (slope 3, stripes L W V at x13-15): Water in W parks the stone at x 13.22
  (over the lava tile). Air in V parks it at x 14.25 (over the water tile). Fire in lava at the foot
  parks it on the last slope tile (x 13.22 in probe 1's layout). A stone parked on a liquid stays
  there when its brake leaves. Earth on the slope can nudge it a few px but dies following it onto
  the liquid. So **a parked stone is permanent**.
- A stone released from rest on the last slope tile rolls about **1.8 tiles and stalls**. Over a
  2-wide foot it stalls on the second liquid tile. A brake-relay chute with 2-wide feet is
  therefore a restart trap. Worse, the stall puts it over stripe 2 whether or not stripe 3's brake
  is there (probe_hop_ride: stone stopped at 14.09 with Air 5 px away).
- A 1-tile roof directly over the foot **jams the stone on the roof corner** while it sits on the
  last slope tile. Feet need 2 tiles of headroom, which lets Fire, Water and Air hop a 1-tile foot.
- `probe_hop_ride.mjs`: the brake trapped in stripe 1 (stone uphill, other liquids downhill) can hop
  (10-tick press, 3-tile headroom); the stone rolls on under her and **carries her** to over stripe
  2. A nice beat, but close to the used key `brake-fires-the-ferry`.
- `probe_scoop.mjs`: a powered elevator whose platform rests just under a stripe tile (inside rock)
  rises **through the liquid tile and lifts the parked stone** straight up. A universal reset, but
  its load collides with any roof above the stripes, so the stripes need open air above them up to
  wherever the stone is returned.

## Why it was not finished

Every layout tried had a restart trap or a player with no job:
- A wrong brake parks the stone over a liquid for good. Recovery needs the scoop, the scoop needs
  open air above the stripes, and open air above the stripes lets players hop across them and lets
  Air glide over with Earth on her head, which bypasses whatever gate the stripes were guarding.
- The temporary brake (stripe 1) is always boxed in between the stone and the next stripes.
- Seams: a parked stone overlaps the next column's plate sensor by 3-14 px depending on exactly
  where its brake stands (an invisible rule). Plates must be two columns apart.

## Next thing to try

Put the stripes at the bottom of a **pit** with walls taller than anyone climbs and open air above
up to the start hall, so the scoop can always lift a parked stone back to the push-off point. That
removes every trap. Treat the pit as a machine whose output is which plate is pressed (plates two
columns apart: slope berth and stripe 2, say), driving gates on a separate route the party walks.
Check that the scoop's top stop is flush with the start hall's floor beside the slope top. Then wire
the route so the temporary key (slope berth, stripe-1 owner braking) and the permanent key (stripe
2) are each needed by a different player at a different time.

## Second attempt, 2026-12-07 (16:00-16:30 UTC): still not built

New measurements (`probe_pool.mjs`, run as `node levels/liquid_brake/probe_pool.mjs none|Y|L`,
layout: slope 3, then lava x13, water x14-15, wall):

- **A player stands ON the surface of their own liquid**, exactly like a floor (Water's feet at the
  water tile's top, body in the row above). So a one-tile stripe can be walked into only from a
  cell beside it that the player can stand on: the slope foot, a bank, or another of their own
  stripes. **An inner stripe (liquid on both sides) cannot be reached on foot at all.** That is the
  real reason every earlier layout failed, and it limits a walk-in run-out to two owner-only
  stripes: the first (entered from the slope) and the last (entered from a bank).
- Water in the right pool cell (x15) parks the stone at 14.22 (over the left pool cell); Water in
  the left cell parks it at 13.22 (over the lava). With nobody braking it ends at 15.06 against the
  wall. **Water cannot push a floating stone** in her own pool (100 ticks pressed into it from the
  cell beside it: it did not move), so the kit-5 "floats" rule does not apply to boulders.

Designs tried on paper and why each still fails:

1. **Scoop lift under the stripes (RESUME's plan).** The lift's top is always offset from the slope
   top by the slope's length, so the stone has to travel back sideways at the top (Earth pushing
   it along a gallery over the slope, or a belt), and then it races the lift: **if the stone gets
   into the pool while the lift is up, the lift comes down onto it and jams for good** (a lift never
   crushes). Wiring a heavy plate over the pool into the lift stops the jam but then holds the lift
   up for ever with the stone floating under it (another trap), and when the lift is down the same
   plate makes it bob up and down under the stone. A self-acting scoop (a column of heavy plates up
   the shaft, so the lift rises exactly while something heavy is in it) works only if Earth never
   stands on the top platform while a stone is rolling, which a person will do.
2. **Riding the scoop down into a stripe** puts a player into whatever liquid is under the column
   they happen to stand in: a ±5 px placement, i.e. a motor challenge, and death if wrong. A
   two-cell pool of one liquid fixes that for its owner only.
3. **Drop shafts from above into inner stripes**: a player leaving the shaft falls the last two rows
   (the stone needs two rows of headroom at the slope foot) with whatever drift they hold, and lands
   in the neighbouring liquid.
4. **The stone as the bridge into an inner stripe** (park it on the far stripe from the bank, walk
   over it into the stripe behind): works on paper, but a stone with no brake stalls inside a
   run-out longer than about three cells, parking permanently on a stripe somebody later needs.
5. **Sludge berths** (nobody can stand in sludge, so the only brake for a stone over sludge is the
   owner of the next stripe): clean, but a stone released from rest on the last slope tile rolls
   about 1.8 tiles and stalls on the second cell, so anyone holding it on the slope and then
   stepping away parks it permanently on the brake's own stripe.

What would make it work, if someone tries again: a run-out of **exactly two stripes** (first from
the slope, second from a bank) feeding a **drop** rather than a wall (so a stone nobody brakes
leaves the run-out instead of parking), with a catch basin and a dedicated return lift whose shaft
holds no liquid; and a slope whose foot nobody can stand on (or a check that the 1.8-tile stall
from the foot lands past both stripes). That gives one permanent key per stone, so the level needs
either several stones or a second machine, and the puzzle has to come from somewhere other than
the run-out itself.

### The tension underneath all of these

Only Earth can move a stone, by pushing it. A stone that Earth can still reach on the run-out can
always be pushed straight onto the plate, which makes the brake pointless: a mud stripe, a frozen
pool (Water freezes, Earth walks the ice) or a rock bank next to the berth all let Earth solve the
machine alone. But a stone that Earth cannot reach can be reset only by a machine (a lift through
the liquid), and every lift that can scoop a floating stone can also come down onto one and jam.
So the idea needs a reset that is not Earth and cannot jam. The one candidate left untested is
the self-acting scoop (heavy plates hung all the way up the lift's shaft so that it rises exactly
while something heavy is in it). It fails only when Earth stands on the raised platform while the
stone rolls into the pool. Closing that would need a top stop that Earth cannot stand on but the
stone can. Nobody has found one.

The 2026-12-07 attempt switched away from this idea after 30 minutes without building a level.

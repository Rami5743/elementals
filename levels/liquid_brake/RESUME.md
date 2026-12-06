# RESUME: liquid_brake (4p, motor off, order 387): NOT BUILT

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

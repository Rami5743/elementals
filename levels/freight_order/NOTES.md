# Freight Order

**Introduces:** the pusher has to ride up ahead of his own load. One lift, one tile wide, takes one
thing at a time; only Earth can push the stone off it at the top, so Earth must already be upstairs
when the stone arrives, and the stone is then put on the lift by a belt only Water can start.

Water, Earth and Air. Motor challenge off: no jump in the level is wider than one tile, nothing
opens on a timer a player has to beat, and every mistake below costs a ride, never the level.

## The intended solution

1. The stone starts standing on the lift's grating, in a pocket one tile high at the foot of the
   shaft. Earth walks into the pocket from the start hall and pushes the stone off the lift to the
   right, across the grating and the slow belt cells, onto the belt (switched off) in the right-hand
   hall. He comes back and stands on the grating himself.
2. Air jumps into the turbine above the start hall; the lift rises while it spins (it runs two
   seconds after each touch, so she jumps again while she waits). Earth rides up and steps off to
   the right of the shaft upstairs.
3. The lift comes back down. Water, who could not get past Earth and the stone in the one-tile
   pocket before, now walks through it, over the stone on the belt, and along the water crawl that
   only she can walk to the lever room. She throws the lever: the belt carries the stone back to the
   lift. Its last four cells creep, and only while the turbine is still.
4. With the stone on the grating, Air spins again. The stone rises; Earth, waiting beside the shaft
   upstairs, pushes it off to the left and parks it **beside** the heavy plate, not on it.
5. The lift comes back. Water returns along the belt to the grating and Air sends her up; she steps
   off to the left and goes past the stone to wait by the exit tunnel.
6. Air walks left through the crawl one tile high to the foot of her draught and flies up it into
   the exit room.
7. Earth pushes the stone onto the plate. The plate lays the bridge (a wide door) across the hole in
   the exit tunnel, and stills Air's draught. Earth jumps over the stone, and Water and Earth walk
   through the tunnel home.

Solve 34.2 s in the recorded solution; par 70 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, at either end. He has to be upstairs before it
  arrives, and he is the only one who can take it off the lift where it starts.
- **Water** is the only one who can reach the lever that runs the belt: the lever room is down a
  crawl one tile high floored with water. Without the belt nobody can put the stone back on the lift
  once Earth has gone up. She also needs the lift herself.
- **Air** is the only one who can spin the turbine that sends the lift up, so she can never ride it
  (it leaves as soon as she touches the turbine, and the turbine is far from the shaft). Her own
  way up is the draught at the far left, which the stone's plate stills.

## The insight

The stone is already on the lift. Sending it up is the first thing anybody tries, and it simply rides
back down: nobody is upstairs to push it off. The only player who can push it off is the one who
must also take it off the lift now, ride up without it, and leave the reloading to a machine somebody
else starts. The loader goes first; the load follows on its own.

The second beat turns the same stone against the team: the plate it must end on also stills Air's
draught. Parked beside the plate it costs nothing; set early, it strands Air downstairs.

## Likely failures and how players recover

All four are played by `levels/freight_order/recovery.mjs`, which then hands over to the solution's
own steps and wins.

- **Air sends the stone up at once.** It rises, waits at the top while the turbine runs down, and
  rides back down onto the grating. One ride lost. (recovery case 1, won at 36.5 s)
- **Earth sets the stone on its plate before Air has flown up.** The draught stops with Air still
  below. Earth jumps over the stone, pushes it back off the plate, the draught blows again, Air flies
  up, and Earth sets it down again. (case 2, 38.3 s)
- **Water waits for the lift standing on its grating while it is up the shaft.** The lift comes down
  on her and presses her through the grating into the slot underneath, where it rests on her head
  (measured: a lift lowered onto anything on its grating does this; it pressed the stone into the
  slot in a probe). Air spins again, the lift rises off her, she jumps back up through the grating,
  steps aside until it is down, and boards. (case 3, 37.0 s)
- **Water starts the belt before Earth has gone up.** The stone goes straight back to the lift and
  Earth, on the wrong side of it, cannot board. Water throws the lever back; Earth pushes the stone
  off the lift into the start hall, jumps over it, and starts again. (case 4, 51.1 s)

The one state that could have lost the level is the stone pressed into the slot under the grating by
the lift coming down on it: the stone would be gone for good. The belt's last four cells (`creep`)
run only while the turbine is still, at 0.5 px a tick, so a stone waiting for the lift needs about
200 ticks to reach the shaft column, longer than the lift's whole descent (144 ticks), whenever the
turbine stops. A stone already on the grating is only there because the lift was down.

Walking into Water's crawl kills Earth and Air, as any liquid does; it is a dead end on the far side
of the belt that nobody else has a reason to enter.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports why it fails:

- **Air sends the stone up first and Earth waits for a gap**: the stone always comes back onto the
  grating, and Earth never gets a lift without it ("earth timed out waiting for a free lift").
- **Earth stands on the plate himself** while the others go home over the bridge, then follows: the
  bridge is gone the moment he steps off it, the tunnel is one tile high so nobody jumps the hole,
  and he falls back downstairs ("level not completed": Earth ends in the lower floor).
- **Earth climbs onto the stone and rides up with it**: both sides of the grating are one tile high,
  so nobody can jump onto the stone there ("level not completed": Earth never leaves the pocket).
- Not scripted, by construction: nobody rides beside the stone (the lift is one tile wide), nobody
  rides Air up her draught (its foot is reached only through a crawl one tile high, and the draught
  lifts her the moment she is in it, so nobody can be on her head or under her), and nobody reaches
  the upper floor by jumping (it is eight tiles up).

## Review checklist, items 12-16

- **12, gates held with a head:** the only door is the bridge, a wide door lying flat in the floor
  of a tunnel one tile high; nobody can stand under it, and `check` prints no ? notes.
- **13, a rider on a head going where only the carrier should:** the pockets at the lift's foot, the
  crawl to Air's draught and the exit tunnel are all one tile high; the shaft is one tile wide and
  closed in rock. No rider gets anywhere a carrier goes.
- **14, a plate on a one-way ledge:** the one plate stands on rock in the upper hall.
- **15, too long or too abstract:** 34 s, every phase a step of the puzzle; the parts (a lift, a
  belt, a lever, a heavy plate, a draught) are all campaign parts.
- **16, nothing to do but the solution:** the stone standing on the lift invites the wrong first
  move, and parking the stone straight on its plate is the wrong second one.

## Kinship with the campaign

The nearest idea in this repository is **Light Porter** (`loader-must-cross-after-the-load`), where
Earth loads the stone on both shores so he crosses after it. Here it is the reverse: Earth must cross
**before** the stone and somebody else's machine sends it after him. In the campaign the nearest is
the family of lift-and-cargo levels (a stone ridden up to a heavy plate); none of them makes the
cargo's only pusher leave it behind. What I tried to invent first was a well of water at the lift's
foot that only the stone and Water could be lifted out of; liquids turned every boarding into a
death, so it became a grating in a one-tile pocket.

The novelty check passes as **invented** (`unloader-rides-ahead-of-the-cargo`).

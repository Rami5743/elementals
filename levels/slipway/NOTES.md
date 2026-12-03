# Slipway — design notes

**Introduces:** the brake fires the ferry. A rolling stone only carries someone who is already
aboard when it starts, and a stone held on a slope only starts when the body in its way moves, so
the one who lets go is the one who launches the rider.

Fire + Earth, motor challenge on. Invented idea: `brake-fires-the-ferry` (coined in
`tools/ideas.mjs`), built on `stone-ferry`, which no 2-player level had used.

## The intended solution

1. Fire jumps into the draught in the bottom room (strength 2 lifts Fire, not Earth), runs the
   one-tile top tunnel east past his gem and drops into the gallery at its far end.
2. Fire walks back west to the one-way ledge, drops through it onto the long slope and climbs to
   the **brake**, a plate halfway down. While anyone stands on it the crest door is open.
3. Earth hauls the stone up the ramp and over the crest. It rolls down and stops against Fire
   (it pushes nobody).
4. Earth follows and climbs onto the stone, on its uphill half.
5. **Fire jumps clear**, straight up the one-tile shaft above the brake and right onto the ledge.
   The stone is free. With Earth aboard it runs down the slope, drops onto the first sludge lake
   and carries him across under a low roof to the far bank.
6. Earth takes his gem and stands on the scale. The gallery door opens, and Fire walks through it
   to the second shaft and drops onto the second slope: the second brake.
7. Earth hops back over the stone, pushes it off the far bank onto the second slope, where it
   stops against Fire, and climbs aboard again.
8. Fire jumps clear onto the second ledge, and the stone carries Earth over the second lake.
9. Fire pulls the lever in his corridor, which opens Earth's wicket. Earth stands on the second
   scale, which opens Fire's porch. Fire goes home, then Earth leaves the scale and goes home.

The recorded solution takes 24.8 s; par is 66.7 s.

## Why each player is needed

- **Earth** is the only one who can move the stone (haul it up the ramp, push it off the far
  bank), and the only one heavy enough for the two scales.
- **Fire** is the only one who can be the brake: Earth cannot stand downhill of a stone he is
  pushing uphill of. Only Fire rides the draught to the gallery, and only Fire can reach the
  ledges and the lever.
- **The interlock.** Earth cannot get across without Fire holding and then releasing the stone.
  Fire cannot get past the gallery door or into his porch without Earth on a scale. Fire's
  release strands him on a ledge he cannot leave until Earth, now across, holds the scale.
  Earth's home is shut until Fire, now on that ledge, pulls the lever.

## The insight

The stone cannot be launched by the one who rides it. The obvious plan, Earth pushing the stone
and jumping on, fails: the stone is faster than he is the moment it tips. Somebody has to stand
in its way, and the ride starts when that somebody gives up the spot. Standing in front of a
runaway boulder looks wrong. It is the whole trick, and it is done twice.

## Likely failures and how players recover

- **Earth hauls before Fire is at the brake.** The crest door is shut and the stone rolls back
  down the ramp onto him. He waits, or lets it roll back. Nothing is lost.
- **Fire jumps clear before Earth is aboard.** The stone goes across alone. The stone makes the
  crossing only once (the third hint says so), and a lake is always within reach, so the level
  restarts. This is the one-time chance the level is built around.
- **Earth sits on the downhill half of the stone.** He overhangs Fire's head, and Fire's jump
  lifts him off. The stone goes alone, so it is a restart. The hint says to sit in the middle.
- **Fire brakes too low on the slope.** From below the shaft's mouth his jump cannot reach the
  ledge. He walks down, the stone follows, and it is a restart. The motor part of the level is
  standing at the shaft and making the full-height jump onto a ledge 2.4 to 2.5 tiles up.
- **Earth pulls up short of the first scale, or leaves it early.** The gallery door shuts. He
  steps back on.

## Shortcuts that were closed

- **Earth hauls the stone over with nobody braking**, to try the ride alone. The crest door opens
  only while the brake plate is pressed, and the brake is beyond the door, so Earth cannot press
  it himself. Scripted: *"Earth hauls the stone over the crest with nobody at the brake"* fails,
  because the stone never passes the crest.
- **Fire jumps a lake with Earth on his head.** Each lake is three tiles, which Earth cannot jump
  and Fire just can. Both lakes have a roof one tile above the stone's float line, so the stone
  and its single rider clear it by 3 px, but a two-player stack bonks and falls in. Scripted:
  *"Fire jumps the first lake with Earth on his head"* fails, because Earth dies in the sludge.
- **A crowd on the scale.** The scales are heavy, and Fire alone does not press them.
- **Earth uses the draught.** Strength 2 does not lift Earth. He can reach Fire's second corridor
  from the far bank (a 1.5-tile hop onto the ledge), but nothing there leads down to his home.

## Kinship with the campaign

The nearest campaign levels are **Rockslide** (`l66_rockslide`), where a rolling boulder is
stopped by a partner in its path, and **Express** (`l69_express`), where the boulder outruns
Earth. In both, the boulder is the cargo and a person stops or chases it. Here the boulder is the
vehicle. The person in its path is not an obstacle to clear away but the launcher, and letting go
is the move that sends the partner across. The roles also run both ways: Fire is stranded by his
own release, and the rider is the one who frees him.

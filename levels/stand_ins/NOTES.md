# Stand-Ins — notes

**Introduces:** a well that reads its keys by storey. The well is one tile wide and two storeys
deep, and a heavy plate hangs at each storey (plates sense in mid-air). Whatever is dropped in
lands on whatever was dropped before it, so each object presses the plate its place in the stack
puts it at. The first thing in is the bottom key and the last thing in is the top key: the order
of dropping is the combination. The **bottom** key opens the store that holds the crate. The
**top** key opens the way home. The boulder is the only heavy object, so it has to go in first to
open the store and has to end up on top to open the exit. The stack has to be turned over.

## The layout

- **The valley** (rows 9-13, floor row 14). The well is at x=11, with a lift for its floor (lowered:
  the well is two storeys deep; raised: it is flush with the valley floor). The lever at x=13 works
  the lift. Left of the well is a lintel over a one-tile crawl (x=10). Beyond it is a small pen with
  a wooden perch (x=8-9, row 12) and a slope up to the wall. The right side is a slope up to a
  one-tile step.
- **The landing** (x=18-20). Ice walls it off from the valley at x=17, and the boulder starts on it.
  Two wooden ledges (rows 9 and 7) climb to the upper level.
- **The store** (upper left, behind the store door at x=17). A hole in its floor at x=11 drops
  straight down the well. The crate key (heavy plate, x=15) opens the crate door at x=10. Behind
  that is the crate, with a slope at the back and Fire's gem on it.
- **The exit corridor** (upper right). The exit door at x=27 needs the top storey of the well
  pressed by something heavy. Both exits are beyond it.

## The intended solution

1. Fire melts the ice and climbs out of the way to the upper ledge.
2. Earth climbs onto the landing, drops behind the boulder and pushes it off the step. It rolls
   down into the valley. Earth pushes it into the well, where it lands on the **bottom** plate, and
   the store door opens.
3. Both climb to the store. Earth stands on the crate key, which opens the crate door. Fire goes in
   past the crate, takes the gem and pushes the crate out through the door and into the hole.
4. The crate falls down the well onto the boulder: the **wrong way up**. The top plate reads a crate
   (light), so the exit stays shut. Both drop down the hole after it.
5. Fire throws the lever and the lift raises the whole stack to floor level. Earth pushes the
   boulder left into the crawl. The lintel scrapes the crate off the boulder, onto Earth's head and
   then onto the lift. Earth keeps pushing the boulder through the pen and up the slope, and holds
   it there.
6. Fire throws the lever back. The lift sinks with the crate alone on it, so the crate is now the
   bottom of the stack.
7. Earth hops up onto the perch (taking Earth's gem) and lets go. The boulder rolls back down
   under the perch. Earth steps off behind it and pushes it into the well, onto the crate. Now it
   presses the **top** plate, and the exit door opens for good.
8. Both climb up to the exit corridor and go home.

There is a second correct order, which some players will find: hold the crate in the store until
the boulder has been taken back out, then drop the crate first and the boulder after it. That
needs the same insight and the same lever work. It just does it before the crate falls instead
of after.

## Why each player is needed

- **Earth** is the only one who can push the boulder. It is also the only heavy body that can hold
  the crate key while Fire is behind the crate door. And it is the one who turns the stack over.
- **Fire** melts the ice that walls the boulder in. It is the one who can be behind the crate door
  while Earth holds the key, so it fetches the crate. It also works the lever while Earth is
  pushing.
- Each needs a **stand-in**. Earth could hold the store door by standing in the well, but then
  nobody heavy can hold the crate key, so the boulder has to stand in for Earth at the bottom of
  the well. At the end, Earth could press the top plate by standing on the boulder in the well.
  The exit would open, but Earth would be the key and could not leave. So the boulder has to be on
  top, and something has to be under it that is neither player: the crate.

## The insight

The well does not care *what* is in it, only *in what order*. The one heavy object is needed at
the bottom first and at the top last. The crate, which looks like it should go wherever the
boulder isn't, has to be slid in *under* the boulder. Doing that means taking the boulder back
out of the well after it opened the store. That feels like undoing your progress, but the store
stays done: the crate is already out.

## Likely failures and how players recover

- **Crate dropped on top of the boulder, exit still shut.** This is the expected first attempt. It
  is not a dead end: raise the lift, push the boulder out under the lintel (which strips the crate
  off), lower the lift, put the boulder back. That *is* the solution's second half.
- **Earth stands in the empty well to open the store.** The store door opens, but the crate door
  needs a heavy key in the store, and Earth is down the well. Climb out (one jump, or the lever)
  and fetch the boulder.
- **Earth stands on the boulder in the well to open the exit.** The exit opens, and Fire can go
  home. But Earth is the key, so it shuts again as soon as Earth climbs out.
- **Boulder dropped on Earth's head in the well.** Earth is stuck under it. The other player throws
  the lever: the lift brings both up to floor level, with the boulder riding on Earth's head. Earth
  walks out under the lintel, which scrapes the boulder off.
- **Crate pushed the wrong way in the store, or along the valley.** Every end of every room the
  crate can reach is a two-tile slope. A crate pushed up one stalls halfway, with room above it to
  hop over and push it back. The same slopes send a boulder rolling back down. The valley is a
  bowl, so the boulder always comes back to the well.
- **Lift lowered with the boulder still on it.** It just goes back into the well. Raise and push
  again.
- **Falling into the well or down the hole by accident.** The well is a single jump out (or the
  lever), and the hole lands you in the well.

Nothing in the level is spent. The ice is the only thing destroyed, and nothing needs it back.

## Shortcuts that were closed

All three are scripts in `shortcuts`, and `check` confirms each fails for the stated reason:

- *Earth keys the store door from the empty well and Fire fetches the crate alone.* The crate door
  needs a heavy key on the plate in the store. Fire waits at it forever.
- *Crate dropped on top of the boulder, then straight to the exits.* The top plate reads the crate
  as light. The exit door stays shut.
- *Earth stands on the boulder as the top key while Fire goes home, then follows.* The exit shuts
  behind Fire the moment Earth climbs out.

Also checked by hand:

- Every door reaches the ceiling (rows 2-6 under the roof at row 1), so there are no jumps over a
  door from a partner's head.
- The hole from the store to the well is seven tiles above the valley floor, out of reach from
  below.
- The boulder cannot leave the valley (steps at both ends), so it can never be carried to the
  crate key. A boulder carried on Earth's head after the lift raises it gains nothing, because
  the store door needs it at the bottom of the well.

## Kinship with the campaign

The nearest relatives are **Totem** (campaign: switches stacked up a wall, pressed by a tower of
players whose order is forced by what stands at the bottom) and this repo's **Clearance** (plates
hung in a shaft, read by how high a lift parks its load). Here the column of plates is pressed by
*objects*, the stack's order is the combination, and the puzzle is turning it over. The well
cannot be pressed by players without making them the key. Totem's tower is made of the players
themselves, and Clearance's load height is a setting of the roof, not of what went in first.

What I tried to invent first, and kept: the stack order. An earlier draft used a light-only lock
(a light plate with an inverted heavy plate on the same tile, so Earth spoils it). It was dropped
because the crate and the boulder then had too many ways to get stuck against walls.

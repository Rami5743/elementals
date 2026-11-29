# Hoistway

**Introduces:** the loader and its load taking turns on a rope. The boulder has to end at the top,
only Earth can push it, and Earth and the boulder together (5) outweigh anything that can be put
in the other cage, so each has to be the counterweight that lifts the other.

One rope, two cages. **X** (left, six wide) starts at the top; **Y** (right) carries a boulder of
its own, wedged against the wall where nobody can ever push it off, so it always weighs 3. The
loose boulder and a crate start upstairs beside X; everybody starts downstairs. Fire, Water and Air
can always get back upstairs by the updraft in the middle; Earth cannot (see below), so the rope is
Earth's only way up. Earth's exit is a pit under a trapdoor that latches open only while the
boulder sits on X at the top **and** Earth stands on the heavy plate beside Y. On the rope Air
weighs ½, Fire, Water and the crate 1, Earth 2, a boulder 3; the heavier cage goes down, equal
cages stay put. The sign in the lower hall says so.

## The intended solution

Six rides (the abstract search over every position of every body and object finds none shorter).

1. **Ride 1, X down.** Air, Water and Fire go up the updraft to the X side. Air and Water get on X
   (1.5, against Y's 3: nothing). Fire pushes the crate onto X and climbs on it: 3.5 > 3, X comes
   down with all four.
2. **Ride 2, Earth up to the boulder.** Earth steps down into X's pocket beside them (5.5). Water
   and Fire hop off (X now Air, crate, Earth = 3.5) and go back up; Water gets into Y at the top:
   3 + 1 = 4 > 3.5, and X carries Earth up to the boulder.
3. **Ride 3, Earth down with the boulder.** Upstairs Earth pushes the crate off X to the left (X is
   now Air alone, ½, and stays up against Y's 4), walks round to the far side of the boulder and
   pushes it onto X, riding with it: Air, boulder, Earth = 5.5 > 4, X goes down.
4. **Ride 4, the boulder up without Earth.** At the bottom Earth simply steps off. Air and the
   boulder (3.5) are now lighter than Y with Water in it (4), so X rises again, carrying the
   boulder up alone. Earth walks through the crawlway and steps into Y, which has just come down.
5. **Ride 5, Earth up against the boulder.** Fire gets into X at the top (Air, boulder, Fire 4.5).
   Water hops out of Y (Y is now ballast and Earth, 5), goes up and joins Fire in X: 5.5 > 5. X
   goes down, Y carries Earth up. Earth steps off onto the plate.
6. **Ride 6, the boulder up for good.** Only once Earth is off Y do Air, Fire and Water climb out
   of X downstairs (the bare boulder, 3, now exactly balances Y's 3, so nothing moves). Water goes
   up and gets into Y: 4 > 3, and X carries the boulder to the top. The trapdoor latches; Earth
   drops into its pit, the others ride the updraft home.

`check`: 103.7 s, par 333 s.

## Why each player is needed

- **Earth** is the only one who can push the boulder, both times it has to be moved (onto X
  upstairs), and the only heavy body on the plate beside Y.
- **Air** is the half that tips two balances: Fire, Water and the crate (3) only *equal* the
  ballast, and the boulder, Fire and Water (5) only *equal* Earth and the ballast. It rides X for
  five rides.
- **Fire** pushes the crate onto X and is half of every counterweight that brings X down.
- **Water** is the other half, and alone in Y it is the tip that sends the boulder up, twice.
- **The crate** is needed too: without it nothing ever brings X down for Earth to board.

The search confirms it: take away Air, Fire, Water or the crate and no state of the level is a
win. `check` agrees for every player idling at its exit.

## The insight

Earth and the boulder can never ride together, and each is the only thing heavy enough to bring
the other up. So they take turns: Earth rides up to the boulder, rides down with it, and then
*gets off* — and that is what sends the boulder up (ride 4). Then the boulder, which had to be at
the top, is used from the top as the counterweight that lifts Earth, and goes down again for it,
and has to be sent up a third time. Rising by stepping off, and sending the key back down after
finally getting it up, are both the opposite of what the map suggests.

## Likely failures and how players recover

- **Earth and the boulder in X together, everyone else in Y.** 5 against at most 5: nothing moves.
  Earth steps off and the cages carry on.
- **Fire, Water and the crate against the ballast.** 3 against 3: nothing moves. Air has to be in
  X as well.
- **Getting out of Y before Earth is off it upstairs (ride 5).** The bare boulder against ballast
  and Earth sends Earth straight back down. Nothing is lost: put the weight back in X.
- **Everybody gets out of X at the top after ride 2** and X just stays there: Y holds it up. Ride
  X down again with the same weights.
- **Pushing the crate off the far ends of the X-side floor.** Both ends are belts that carry
  anything on them back inwards, so nothing can be pushed into a corner up there; a player can
  always stand on the belt behind the crate or boulder and push it back.
- **Standing in a shaft's pocket when its cage comes down.** The cage settles on your head and
  waits; once it rises again (or you are freed by moving weight) you can jump out. Nothing jams
  for good: a cage that stopped on a body carries on as soon as the body is gone (probed).

There is no checkpoint because nothing can be lost: the boulder and crate can never be pushed off
a cage downstairs (each bottom stop is a pocket a step below the hall), so they only ever move
upstairs, where every edge is a shaft (a push over it lands them on the cage below) or a belt.
The abstract search found no reachable state from which the level cannot be won.

## Shortcuts that were closed

All five are scripts in `solution.mjs` and `check` proves each fails:

- **Earth walks into the updraft.** The two openings into the updraft's sealed base are one tile
  high and floored with a belt running out at 2.8 px/tick: Fire, Water and Air (3.2-3.4) walk
  against it, Earth (2.6) cannot. *Fails: Earth stuck on the belt edge.*
- **Air carries Earth up the updraft on its head** (an updraft lifts Air with Earth on it: probed
  at 2.7). The stack can be carried onto the ledge, but the one-tile opening scrapes Earth off.
  *Fails: Earth left on the ledge, Air rises alone.*
- **Fire pushes the boulder onto X** instead of Earth riding up for it. *Fails: it doesn't move.*
- **Ride 1 without the crate.** 2.5 against 3. *Fails: X never comes down.*
- **Earth rides back up beside the boulder** with Fire and Water both in Y. 5 against 5.5.
  *Fails: X never rises.*

Also checked by hand: Earth cannot reach the X side upstairs except in X (the updraft's walls are
four tiles tall; Earth tops out at 3.4 from a partner's head, and anything Earth could climb into
from the top is the updraft itself, which drops it to the bottom); the ballast cannot be pushed
off Y (it is against the wall at both stops, and downstairs Y sits a step below the hall); the
trapdoor needs the boulder on X *and* a heavy body beside Y at once, and the only heavy bodies are
Earth and the boulder; the shafts are fourteen tiles tall, beyond any boost.

## Kinship with the campaign

Nearest is **Counterpoise** ("It takes everyone to lift what only two of them can move"), where a
seesaw needs nearly everyone to lift a load; **Weighbridge** and **Lend a Hand** also put Earth on
a lift. In all of them the weight on one side is something the group arranges once. Here the load
and the only one who can move it are each other's counterweight and have to swap ends of the rope
three times, and the decisive move twice is somebody *leaving* a cage. In this repo the rope
levels (Opposite Pans, Half-Weight Keeper, Absent Ballast) are about switches, snatch blocks and
the half-weight rider; none has a load that must also be the counterweight for its own loader.

The first version (stone and crate downstairs, cages flush with the floor) passed `check`, but a
cage that comes down onto a boulder shoved into its empty shaft foot never gets it back; probing
that led to the pockets and to keeping every object upstairs, which also made the puzzle two rides
longer.

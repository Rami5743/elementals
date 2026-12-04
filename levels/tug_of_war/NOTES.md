# Tug of War

**Introduces:** a crate sealed in a one-tile pipe between two rooms that never meet can be pushed
but never pulled or passed, so each player can only ever *send* it towards the other, never fetch
it back; every placement is a turn handed to your partner, and undoing it is always their move.

Fire + Earth. Motor challenge off: no jump wider than a hop onto a lift, no window to run, every
machine waits for as long as anybody likes.

## The layout

- **The pipe**, along row 16 from column 8 to 31: one tile high, so nobody jumps in it and nobody
  gets past the crate. The crate starts in the middle (column 19). Fire's room is above its west
  end, Earth's above its east end; the two rooms share no wall opening, so the pipe is the only
  thing they have in common, and only the crate ever crosses it.
- **Two holes into each end** of the pipe from each room (Fire: 8 and 10, Earth: 31 and 29). The
  outer hole stands on a plate that opens a one-tile **stop door** beside it (9, 30): only someone
  who came in by the outer hole can walk past the stop, so the crate can never be pushed into the
  last cell under the outer hole, where nobody could get behind it again. See "Warnings" below.
- **Four marks** on the pipe floor: **a** (14, light), **b** (17, heavy), **c** (22, light),
  **d** (25, heavy). The crate holds only the light ones; Earth holds any; Fire only the light ones.
- **Four balconies**, four tiles above the floors, each reached by a one-tile lift that comes down
  again when its key goes off; anybody up there can always drop back down.
  - Fire's gem balcony (west end): lift needs **a and b**.
  - Fire's home balcony (east end of his room): lift needs **a and d**.
  - Earth's gem balcony (east end): lift needs **a and c**.
  - Earth's home balcony: a lift that carries whoever stands on it (its own seat plates).
- **Two hall doors**, wired inverted: the **west door** in Fire's room (between the gem lift and the
  holes) is shut while **b** is held; the **east door** in Earth's room (between the holes and the
  gem lift) is shut while **c** is held.

Fire pushes only east (he is always west of the crate), Earth only west. Fire's body reaches the
marks west of the crate, Earth's the marks east of it.

## The intended solution

1. **Fire goes west** of the west door and stands on his gem lift.
2. **Earth drops into the pipe and sends the crate all the way to a**, then stands on **b**. The
   west door shuts; the gem lift (a and b) rises with Fire: **Fire's gem**.
3. Fire drops back to the floor; **Earth steps off b** so the west door opens again (the gem lift
   goes down).
4. **Earth climbs out and goes east** of the east door, onto his gem lift.
5. **Fire drops into the pipe and sends the crate to c**: the east door shuts behind Earth. Fire
   walks back and **stands on a**. The gem lift (a and c) rises with Earth: **Earth's gem**.
6. Earth drops back down, and is now shut out of the pipe by his own key (the east door is shut
   while the crate is on c). **Fire pushes the crate on, past c**, the opposite of where anyone
   wants it, to let Earth back in, then climbs out onto his home lift.
7. **Earth drops in, sends the crate back to a**, and stands on **d**: Fire's home lift (a and d)
   rises. **Fire is home.**
8. Earth climbs out and rides his own lift home.

The gem phases can come in either order; the end cannot: Fire's home needs Earth's body on d,
so Fire goes home first and Earth last.

## Why each player is needed

- **Fire** is the only one west of the crate: he is the only one who can send it east (onto c for
  Earth's gem, and past c to let Earth back in), and the only body that can stand on a while the
  crate is east of it.
- **Earth** is the only one east of it, so the only one who can send it west onto a, and the only
  heavy body: b and d are heavy marks, and nobody else can hold them.
- `check` confirms neither can finish while the other waits at its exit.

## The insight

You can't fetch the crate. Every mark on your own side of the pipe is held for you only after your
partner sends the crate there, and they can only send it towards you. So the two of you take turns
like players of a board game: each placement is a move handed over, and what one move gives
(the crate on c, Earth's gem) is taken back only by the *other* player's next move.

**The interlock:** the key that sends Earth up to his gem (crate on c) is also the key that shuts
Earth out of the pipe (the east door, inverted on c), and Earth's key for Fire's gem (standing on
b) also shuts Fire out of the pipe (the west door). Each gift costs the giver's partner the way
back, and must be given up again before the next move: Earth steps off b and loses Fire's gem
lift; Fire pushes the crate off c and loses Earth's gem lift.

**The counter-intuitive step:** step 6. The crate has just been put exactly where it was wanted,
and the next move is to push it *further away*, past the mark, which looks like undoing the work,
but it is the only way to reopen the east door so Earth can come back in and send it west.

## Likely failures and how players recover

- **Fire waits by the holes for his gem lift.** When Earth steps on b the west door slams shut
  between Fire and the lift. Earth steps off, Fire goes west, Earth steps back on: a few seconds.
- **Earth stays in the pipe while Fire sends the crate to c.** The east door shuts with Earth on
  the wrong side of it. Fire pushes the crate on past c (the door reopens), Earth sends it back
  west well past c, climbs out and goes east, and Fire sends it to c again.
- **Earth goes home first.** His lift takes him up, but Fire's home needs Earth on d. Earth drops
  off his balcony and goes back down into the pipe.
- **Pushing the crate onto b or d.** Those marks are heavy: the crate does nothing there.
- **Pushing the crate to the far end.** It stops one cell short of the outer hole, against the stop
  door; whoever comes in by the outer hole can always get behind it.

Nothing is spent for good: every door reopens, every lift comes back down, every balcony can be
dropped from, and the crate can always be pushed by one of the two.

## Shortcuts that were closed

- **Jumping to a balcony from a parked lift**: four tiles above the floor and three above a parked
  lift, more than Fire (2.7) or Earth (2.4) jumps. Script: *Fire jumps from his parked lift to the
  exit balcony*.
- **Fire's home with Earth's body alone**: the home lift needs a as well as d, and with Earth east
  of the crate only the crate can hold a. Script: *Earth holds d but never sends the crate onto a*.
- **Getting past the crate**: the pipe is one tile high, so nobody hops it; under the holes the
  crate sits under a one-tile-wide opening and the cells beside it have a roof. Script: *Fire hops
  over the crate in the pipe*.
- **Head-stacking and carrying**: impossible, the rooms never meet.
- **The crate trapped at a dead end**: the stop doors (above).

## Warnings

`check` warns that the two stop doors "stay open only 0.6 s". They are not windows: a stop door
opens while its owner stands on the plate under the outer hole and, as they walk on, closes *onto
them* (a closing door rests on whoever is under it), so nobody can miss it. They exist only to keep
the crate out of the last cell.

## Kinship with the campaign and this repo

Nearest in the campaign is **Ice & Flame** (two tunnels, each clears the other's way) and **Box
Relay** (a crate on a plate at the right moment); here neither player ever reaches the other's
side, and the only shared object can move only one way for each of them. In this repo,
**Single-file stone** ideas (a boulder only Earth moves forwards) and **Buffer Stop** (a stone that
parks against a body) are the closest; Tug of War differs in that *both* players push the same
crate, from opposite ends, in opposite directions, and the puzzle is the turn-taking that forces.

# Springboard (`springboard`) — Fire + Water, motor

**Introduces:** the boost as the only ladder. Every way up in this level is a one-wide shaft whose
lip is exactly four tiles above its foot. Nobody jumps four tiles, and a jump off a partner who is
standing still tops out at 3.63, so the only way up is a *boost*: the one underneath jumps, and the
rider jumps off their head a moment later (anything from 1 to 24 ticks after the springboard
leaves the ground, measured in this shaft; together or earlier is a plain head-jump and falls
short). The springboard always stays behind. And the foot of each shaft is a liquid, so only that
liquid's element can stand there and be the springboard: **the shaft decides who goes up**.

Three floors: the ground (feet at row 20), the middle floor (row 13) and the top floor (row 9).

| shaft | foot | springboard | who goes up |
|---|---|---|---|
| ground to middle (x=33) | lava | Fire, always | Water |
| middle to top (x=36) | a pool of water, freezable | Water, or, while it is frozen, Fire | Fire, or, while it is frozen, Water |

Two gales (strength 2.7, which lifts Fire and Water) carry the springboard up afterwards: the
first (x=5, ground to middle) runs for five seconds from a timed button on the middle floor; the
second (x=2, middle to top, over sludge) runs while a lever on the top floor, beyond a five-tile
strip of water that Fire cannot cross, is on. The pool's freeze pad is on the **ground** floor, and
the pool stays frozen for 840 ticks (14 s) after Water steps off it.

## The intended solution

1. Fire climbs to the lava at the foot of the first shaft (taking its gem in the corridor). Water
   climbs onto Fire's head. Fire jumps, Water jumps off Fire a moment later: the boost puts Water
   on the middle floor. Fire stays in the lava.
2. Fire goes back down to the foot of the first gale. Water presses the gale button; Fire jumps
   into the wind and is carried up to the middle floor.
3. The obvious move now is the second shaft, and it is wrong: Water stands in its own pool and
   throws Fire up, and Fire arrives on the top floor on the wrong side of the water strip, unable
   to reach the lever or either door. The top floor needs **Water** first, so in the water shaft
   **Fire** must be the springboard, and Fire can only stand there on ice.
4. So Water gives up the middle floor: it drops through the ledge at x=24 to the ground floor and
   stands on the freeze pad. The pool upstairs freezes.
5. The race. Fire presses the gale button; Water steps off the pad (the thaw clock starts), runs
   into the gale, rides up and runs the whole middle floor to the water shaft. Fire runs there too
   and stands on the ice. Water climbs onto Fire, and they boost: Water is on the top floor. Fire
   steps off the ice before it thaws. The script needs about 600 of the 840 ticks; people have about
   four seconds to spare, enough for one missed boost.
6. Water wades the strip (its gem is over the water) and throws the lever: the second gale starts.
7. Fire walks back along the middle floor, hops the first gale's hole, and jumps into the second
   gale over the sludge. It carries Fire to the top floor on the doors' side. Both go home.

Recorded solution: 45.3 s; par 90 s.

## Why each player is needed

- **Fire** is the only one who can stand in the lava, so the first boost needs Fire underneath.
  Fire is the springboard both times, and starts the gale that brings Water back up for the race.
- **Water** is the only one who can work the freeze pad, the only one who can cross the strip to
  the lever, and so the only one who can be the first up both shafts. It starts both gales that
  bring Fire up.
- Neither can climb a shaft alone, and the two gales are both started from a floor the springboard
  has not reached yet. `check` confirms that neither can finish while the other idles at its door.

## The insight

Your own liquid is the one place you can never be thrown from. The lava shaft looks like Fire's way
up and is Water's; the water shaft looks like Fire's way up too (Water stands in its pool, Fire
climbs), and that is the trap, because the top floor wants Water. To send Water up its own shaft,
Fire has to stand in Water's pool, and the only way to do that is to freeze it from the ground
floor, which means Water first has to give up the middle floor it worked to reach, and then win
it back against the thaw.

## Likely failures and how players recover

- **Water throws Fire up the water shaft** (the plausible wrong plan). Fire is stuck between the
  strip and the wall. Recovery: Water drops to the ground floor and stands on the pad; Fire drops
  through the ledge at the lip onto the frozen pool and steps off; Fire presses the gale button for
  Water. About 20 s lost.
- **Freezing first.** Water, newly on the middle floor, goes straight back down to freeze the
  pool before bringing Fire up: there is nobody upstairs to throw it, and the ice thaws unused. It
  costs one more boost in the lava.
- **The boost is mistimed** (jumping together, or too late): the rider lands back on the
  springboard's head and tries again. Nothing is lost except, in the race, time.
- **The ice thaws under Fire** (the race was lost): Fire dies and play restarts at the checkpoint
  on the middle floor. The pad, the button and both gales can all be used again, so the race can
  be run as often as needed.
- **Jumping into the second gale before Water has thrown the lever**, or walking into the first
  gale's hole: the sludge kills, the gale shows dimly while it is off, and the checkpoint is near.

## Shortcuts that were closed

Every one of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms each fails.

- **Fire jumps the water strip** after being thrown up the water shaft: five tiles is beyond
  Fire's widest jump (three). *(fire dies in the strip)*
- **No boost, a plain jump off the head**: 3.63 tiles, short of the four-tile lip. *(Water lands
  back on Fire)*
- **Water as springboard on the corridor floor beside the lava**, throwing Fire sideways into the
  shaft: the corridor is three tiles high and its roof stops the rider before it is under the
  one-wide hole. *(Fire falls back into the lava)*
- **Fire as springboard on the floor beside the unfrozen pool**, throwing Water in sideways (this
  would skip the freeze): the same roof. *(Water falls into its pool)*
- **A boost on the ground floor**: the middle floor is seven tiles above the ground floor, beyond a
  boost's 6.3, so the drop ledge is a one-way door. *(Water lands back on Fire)* The same from the
  top of the step, leaning for the ledge: the ceiling stops it. *(Water falls to the ground)*
- **Fire throws Water into the idle second gale's hole** from the floor beside it (this would skip
  the freeze and the strip): the roof again, and the sludge below. *(Water dies in the sludge)*
- The second gale's foot is sludge, so nobody can stand under its hole and boost up it while it is
  off; the first gale's hole is seven tiles above the ground floor.
- The gale button is on the middle floor, so neither gale can be started from below; the lever is
  on the top floor beyond the strip, so it cannot be thrown by Fire.

## Kinship with the campaign

The nearest campaign level is **Lend a Hand** (`t03_lend_a_hand`): a human ladder up a cliff from
Water's pool, then an elevator for whoever stayed below. Springboard grows out of the same two
facts (the one underneath stays behind, and a pool decides who can stand at the foot) and takes
them somewhere Lend a Hand does not go. Its ladder is a timed boost to four tiles that a head-stand
provably cannot replace; there are two shafts with opposite liquids; and the solution turns on
reversing the pool's owner: freezing Water's own pool so that Fire can stand in it and throw Water
up, against a thaw clock that starts on another floor. **Crosswind** (`l14_crosswind`) shares the
freeze pad on another floor and the sludge, not the idea. In this repo, **Updraft Duet** has a
landing that melts from the moment you leave the pad. Here it is the springboard's footing that
melts, and the race is to get the rider onto it.

The idea is new to the vocabulary: `boost-strands-the-springboard`
(`node tools/novelty.mjs springboard`: PASS, invented).

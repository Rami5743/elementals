# Slow Match (`slow_match`) — Fire + Water

**Introduces:** a lake made of short pools on one freeze pad, with thaw times that step up along
it, so the ice goes out from one end like a burning fuse and the lake can be crossed only in the
direction it burns (`thaw-runs-like-a-fuse`, coined here).

Motor challenge: on. There are exactly two moments of precision, the two fuse runs, and each is
the same move: throw a lever back the moment the ice appears, then run without stopping. Both give
Fire about two seconds (110–130 ticks, measured by delaying the scripted start) between the ice
appearing and the last moment he can step onto it, and the slack grows with every pool he passes.

## The intended solution

The map: Fire and Water start on the west shore. East of them a one-tile-high tunnel runs over the
**lower lake** (nine 2-tile pools, thaw times 200, 230 … 440 ticks, so it burns west to east) to the
east cavern, where a stack of one-way ledges climbs to the **landing**. From the landing a second
one-tile tunnel runs west over the **upper lake** (six pools, 200 … 350 ticks from the east end, so
it burns east to west) to the upper hall, where a **hatch** in the floor opens on Water's drop
shaft. The level's one **freeze pad hangs in that shaft**, two tiles down, and drives every pool of
both lakes. The shaft ends in a pit with Water's gem and a climb back up to the hall.

1. **Water goes the long way round on foot.** The lakes are only water to her: she wades the lower
   lake east, climbs the ledges past Fire's gem, wades the upper lake west into the hall and stands
   on the hatch. Fire cannot follow; his tunnel is open water.
2. **Fire throws the west-shore lever.** It opens the hatch (Water falls past the pad, and both
   lakes freeze) and it also shuts the lower tunnel's mouth, an inverted one-tile door.
3. **Fire throws the lever back** the moment the ice appears: the hatch closes, the mouth opens,
   and he runs the lower lake east, ahead of the thaw that starts at the shore behind him.
   (Precision moment 1.)
4. Water takes her gem in the pit and climbs back to the hatch. Fire climbs the ledges, taking his
   gem, to the landing. The upper lake froze on the first drop too and has long since gone.
5. **Fire throws the landing lever**: hatch open (Water drops again, both lakes freeze), upper
   mouth shut. **He throws it back** and runs the upper lake west, ahead of the thaw that starts at
   the landing. (Precision moment 2.) In the tunnel mouth at the far end he lights the **torch**,
   which opens the door in front of Water's exit on the west shore.
6. Fire walks to his exit in the hall. Water climbs out of the pit a second time and walks home
   the way she came, through both lakes, to the west shore, where the torch has opened her door.

The recorded solution takes 34.6 s; par is 90 s.

## Why each player is needed

- **Water** is the only one who can reach the pad (she alone can wade the lakes to the hall) and
  the only one whom the pad answers. Without her drops there is no ice at all.
- **Fire** is the only one who can work the levers that open the hatch (they stand on his side of
  each lake), and the only one who can light the torch that opens Water's own door. With Fire
  idling in his exit Water can tour, but the hatch never opens and her door never does either.

## The insight

The ice goes out like a fuse, so each lake is a one-way road, and the way it points is shown by
where the ice vanishes first. The other half of it: the pad cannot be held, only fallen past, so
the presser is never the bridge's keeper, and the lever that opens her drop is the one that shuts
the runner's road, so it has to be thrown back the moment the splash comes.

## Likely failures and how players recover

- **Fire leaves the lever on and waits for the ice.** The tunnel mouth stays shut while the fuse
  burns. Throw it again; Water climbs out of the pit (three ledges) and stands on the hatch again.
- **Fire starts too late.** He can see the ice going from the near shore; he should not step out.
  Same recovery: another drop. If he steps out and the thaw catches him, a checkpoint stands on
  each starting shore (west shore and landing).
- **Fire tries to run the upper lake on the first drop.** It thawed minutes before he got there.
  He waits on the landing and asks for a second drop.
- **Fire throws the lever back too soon,** before Water has fallen: the hatch shuts under her
  feet and nothing freezes. Throw it again.
- **Water goes home early.** The lakes are always open to her, and the levers are back at rest
  whenever Fire is not working them, so she can always come back.
- Nothing in the level is spent: levers toggle, the torch is permanent, the pit always has its
  climb, so a mistake costs one more lap of the pit, never the level.

## Shortcuts that were closed

All three are scripts in `solution.mjs` that `check` runs and proves fail.

- **Fire rides across on Water's head while she wades.** Both tunnels are one tile high; Fire is
  scraped off at the lower tunnel's mouth (script: `Fire rides on Water's head through the lower
  lake`).
- **One drop for both lakes.** The upper lake's fuse is lit by the same drop but has burnt out
  (200–350 ticks after the drop) long before Fire, who needs at least eight seconds to run, climb and reach its far end, gets there:
  he dies at the first upper pool (script: `one drop for both lakes`).
- **Water keeps the pad pressed from below.** The pad's sensor sits two tiles under the hatch, out
  of reach of a full jump from the pit floor; the ice thaws under a strolling Fire
  (script: `Water re-presses the pad by jumping from the pit floor`). Nobody can stand on it: the
  shaft is one tile wide with no ledge.
- **Crossing against the fuse.** Starting at the far end means running into the front: the far
  shore's pool thaws first, after 200 ticks, and the levers that light the fuse stand on the
  starting shore of each lake, so nobody is ever at the wrong end with time to spare.
- **Jumping a lake or a door.** No jumps in a one-tile tunnel; both mouth doors and the hatch are
  one tile and fill their openings; the porch door reaches the west shore's ceiling.

## Kinship with the campaign

The nearest campaign level is **Torchlight** (`l06_torchlight`), where ice bridges a pool and
torches do the powering. There the freeze is a held state and the pool is one crossing; here the
pad cannot be held at all, the bridge is a moving front with a direction, and the same freeze is
spent on two lakes that point opposite ways. Of this repo's levels, **Thaw** also feeds two pools
from one pad, but its pools are inverted against each other (never ice together); here every pool
is ice together and the difference is only *when* each goes out.

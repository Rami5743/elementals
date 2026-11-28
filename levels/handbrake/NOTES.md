# Handbrake

**Introduces:** a brake on a rope. A door is laid across the counterweight pan's own row.
Platforms pass through doors, but whatever rides on them cannot. So with the brake shut, anything
loaded on that pan is really standing on the door, and the rope waits however unequal the loads
are. That breaks the rule every rope in the game obeys: the player who loads the counterweight is
never the one it lifts, because the pan leaves before they can reach it. Here the one heavy player
can load the one heavy stone, walk across, board, and have somebody upstairs let go.

Fire + Earth + Air, motor challenge **off**: nothing is timed and every jump is short.

## The map

- **The hall** (floor row 12). Earth starts at the west end with the **stone** (a rolling boulder,
  x9) between it and **pan A** (x12–13), the rope's counterweight pan, flush with the floor over
  the **pit**. The **brake** is a door across pan A's row. It starts released: the **brake lever**
  (x17, under the sign) is on. Next to it is the **goods lift** shaft (x18–19). At x22 a one-tile
  **chute** drops into the cellar. Fire and Air start east of it, beside **pan B** (x26–27), the
  riders' pan. Pan B sits in an alcove one step below the hall floor.
- **The rope** (pulley, range 8): pan A drops from the hall to the cellar floor while pan B rises
  from its alcove to the loft. On the rope Air weighs ½, Fire 1, Earth 2 and the stone 3. Pan B
  weighs ½ of its own, so an empty rope always comes home.
- **The cellar** (floor row 20). The torch (x15) runs the goods lift, a loop between the cellar
  and the hall. Pan A's and the goods lift's bottom stops are floored with doors that never open,
  so the floor is always there; a lift coming down onto somebody just waits on them. The cellar's
  east wall (x20) parks a pushed stone squarely on the goods lift. The chute comes in over that
  wall on a three-tile slope.
- **The loft** (floor row 5). The three exits are here, and so is the **turbine** (x29). It is
  wired to the brake too, so spinning it lets the brake go for four seconds. A one-tile drop at the
  loft's west end (x18) falls down the goods shaft: the way back, never the way up.

## The intended solution

1. **Fire goes down the chute** into the cellar and lights the torch. The goods lift starts
   running, and Fire rides it back up to the hall.
2. **Fire and Air board pan B. Earth pushes the stone onto pan A** (the brake is released). The
   stone, 3, outweighs Fire + Air + the pan, 2, so pan A sinks into the cellar and Fire and Air
   rise to the loft. They step off at once, before the rope can take them back.
3. **Earth fetches the stone back.** Earth drops into the pit (pan A is down there with the stone
   on it). It hops back over the stone and pushes it east off the pan. Pan A, now empty, goes home,
   and pan B comes down to its alcove. Earth waits for the goods lift to come down, pushes the stone
   onto it against the east wall, and rides up with it.
4. In the hall Earth hops over the stone and pushes it back west off the lift, as far as the brake
   lever. **Earth throws the brake on.**
5. **Earth pushes the stone onto pan A.** Nothing moves: the stone is standing on the brake. Earth
   walks over, hops the chute and **boards pan B.**
6. **Air spins the turbine** in the loft. The brake lets go, and the stone (3) outweighs Earth + the
   pan (2½), so Earth rises to the loft. Everyone walks home.

The recorded solution takes 54 s; par is 120 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, and the only load the stone can lift that the
  others cannot lift for themselves.
- **Air** is the only one who can spin the turbine, the only way to let the brake go from upstairs.
  Without Air, the brake can only be released from the hall lever, and whoever pulls it stays
  downstairs.
- **Fire** is the only one who can light the torch, and without the goods lift the stone can never
  come back up out of the cellar, nor Earth with it.
- `check` confirms it: the level cannot be finished while any one of them waits at its exit.

## The insight

The stone is the only thing heavier than Earth on the rope, and only Earth can load it. A rope
moves the instant it is loaded, so Earth can never put the stone on and then be on the other pan.
The brake turns the rope's two moments, loading and moving, into two separate steps. So the order
is: brake on first, against the instinct to load first; then load; then board; then somebody who is
already upstairs lets go. That somebody has to get up there first, and the only thing that takes
them up is the same stone. So the stone is spent once on the light pair, then fetched back out of
the cellar for Earth.

The arithmetic is meant to be read off the hint, not discovered by trial. Fire + Air (2 with the
pan) ride on the stone but tie with Earth. Earth + Air tie with the stone (3 against 3), and
Earth + Fire outweigh it. So Earth always rides alone and last.

## Likely failures and how players recover

- **Loading the stone with the brake released.** This is the obvious first move. The rope goes at
  once and pan B leaves for the loft empty. Recovery: Earth goes down (the pit is open), pushes the
  stone off pan A (the rope comes home), and brings it up on the goods lift again. About 20 s.
- **Earth tries to ride with a partner.** With Air it is a tie and nothing moves; with Fire, pan B
  is the heavier side. Recovery: step off.
- **Letting the brake go from the hall lever.** Earth rises, but whoever pulled the lever is left
  in the hall. Recovery: the others take the drop at the loft's west end back down the goods shaft,
  Earth unloads pan A in the cellar so the rope comes home, and the stone comes up the goods lift
  again.
- **Pushing the stone the wrong way off the goods lift.** Earth arrives in the hall on the far side
  of the stone from pan A. Pushed east, the stone drops into the chute, rolls down the slope over
  the cellar wall and stops on the open cellar floor (x14), ready to be pushed onto the goods lift
  again. It can never reach pan B's alcove.
- **Pushing the stone onto the goods lift's spot while the lift is away.** The lift comes down
  onto the stone and waits on it. Earth pushes it aside, and the lift finishes coming down.
- **Standing on a pan after arriving in the loft.** When the stone leaves pan A the rope comes home
  and takes anyone standing on pan B back down with it. Recovery: ride up again next time.
- Nothing can be lost for good: the stone cannot reach pan B's alcove or any notch under a lift,
  and every storey has a way back to the others.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`), each failing for the reason shown by `check`:

- **Earth and Air share the stone's ride** while Fire lets go from the hall: 2 + ½ + ½ is
  exactly 3, so the rope does not move.
- **Earth loads the stone without the brake** and runs for pan B: the pan has gone before Earth is
  halfway there.
- **Air climbs a standing tower of all three** in pan B's alcove: it tops out well short of the
  loft.

Considered and argued:

- **The hall lever as the release.** It works, but strands whoever pulls it (see above). It is
  ten tiles from pan B, so Earth can never reach it from the pan.
- **The chute and the drop are one-way.** Nobody climbs the chute's three-tile slope-and-shaft, and
  the drop at the loft's west end is seven tiles above the hall, out of reach of any standing
  tower.
- **A three-player boost** (jumping off a partner just as they leave the ground) can put one
  player in the loft through pan B's shaft or the drop. It needs the other two underneath, so it
  never saves Earth's ride. Boosting Earth up leaves nobody who can load the stone, and Earth has to
  come back down the drop. At most it replaces Fire's or Air's ride, and costs a precision trick the
  intended route never needs.
- **The brake holds by its riders, not its platform.** A braked, overloaded rope shudders by a
  pixel, which is why pan B sits a step down in its alcove: the shudder is never a lip anybody
  walks into.

## Kinship with the campaign

The nearest campaign level is **Ballast** (l38), where somebody has to lift Earth on a rope, and
**Gondola**/**Ferryman** for a carrier that moves while enough is loaded. In all of them the rope
answers the loads the moment they change. Here the new piece is the brake, which separates loading
from moving. Earth, the one who loads, becomes the one who rides, and the release has to come from
upstairs. Among this repo's 3-player levels, **Fractional Recall**, **Weight of Two** and **Memory
Loom** are rope levels too, but they are about what the weights add up to. Here the arithmetic is
given away in the hints and the puzzle is the order of brake, load, board and release.

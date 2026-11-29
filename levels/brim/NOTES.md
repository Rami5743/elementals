# Brim

**Introduces:** a brake on a rope, for two players. A door is laid across the counterweight pan's
own row; platforms pass through doors but whatever rides on them cannot, so with the brake shut
anything loaded on that pan is standing on the door and the rope waits however unequal the loads
are. The one heavy player can load the one heavy stone, walk across, board the other pan, and have
somebody upstairs let go. And before that, the heavy player has to spend itself, not the stone, as
the counterweight that puts the releaser upstairs.

Earth + Air, motor challenge **off**: nothing is timed, every jump is a short hop, and the only
clock (the turbine's 5 s release) is more than the 3.2 s the ride takes.

## The map

- **The hall** (floor row 11). Earth starts at the west end beside the **stone** (a rolling
  boulder, x5). East of it is **pan A** (x8–9), the rope's counterweight pan, flush with the floor
  over its shaft; the **brake** is a door across pan A's row, released at the start (the **brake
  lever**, x11, under the sign, is on). Then the **goods lift** notch (x15–16), a loop lift between
  hall and cellar that never stops running, and right against it a one-tile **bump** (x17) that
  players hop and the stone can never cross. Air starts east of it, beside **pan B** (x24), the
  riders' pan, one tile wide, in an alcove one step below the floor.
- **The rope** (pulley, range 9): pan A drops from the hall to the cellar floor while pan B rises
  from its alcove to the loft. On the rope Air weighs ½, Earth 2, the stone 3; pan B weighs ½ of
  its own, so an empty rope always comes home.
- **The cellar** (floor row 20). Pan A's and the goods lift's bottom stops are floored with doors
  that never open. Earth's gem is here.
- **The loft** (floor row 3): the exits, and the **turbine** (x29), wired to the brake as well, so
  spinning it lets the brake go for five seconds. A one-tile **chute** at the loft's far east end
  (x37) drops into the cellar: the way back down, never the way up.
- The stone **rolls**, and every wall it can reach (the hall's west end, both ends of the cellar)
  is a slope, so it always rolls back out of a corner. Nowhere it can go leaves it unpushable.

## The intended solution

1. **Air takes its gem** (a jump in the hall) and steps down into the alcove onto pan B.
2. **Earth hops the stone onto pan A.** Earth (2) outweighs Air and its pan (1): Earth sinks to the
   cellar and Air rises to the loft. Air steps off at once.
3. **Earth steps off pan A** in the cellar. The empty rope comes home: pan A up to the hall, pan B
   down to its alcove. Earth takes its gem and rides the goods lift back up to the hall.
4. **Earth throws the brake lever: brake on.** Nothing visible happens.
5. **Earth hops back over the stone and pushes it onto pan A.** Nothing moves: the stone is standing
   on the brake.
6. **Earth hops the stone, waits for the goods lift to be at the hall, crosses on it, hops the bump
   and boards pan B.**
7. **Air spins the turbine.** The brake lets go; the stone (3) outweighs Earth and the pan (2½);
   Earth rises to the loft. Both walk home.

The recorded solution takes 39 s; par is 120 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, the only load heavier than Air and its pan
  (so the only counterweight that can send Air up), and the only rider the stone can lift that
  nobody else would carry.
- **Air** is the only one who can spin the turbine, the only way to let the brake go from
  upstairs. Without someone upstairs, the brake can only be released from the hall lever, and
  whoever pulls it is left in the hall.
- `check` confirms it: the level cannot be finished while either of them waits at its exit.

## The insight

A rope moves the instant it is out of balance, so whoever puts the counterweight on can never be
the one it lifts: the pan leaves before they reach it. The brake splits loading from moving. So
the order is brake first (against the instinct to load first), then load, then board, then a
partner who is already upstairs lets go. That partner has to get up there first, and the second
half of the insight is what sends them: not the stone (which would then have to be fetched back
out of the cellar for Earth's own ride) but Earth itself, standing on the pan the stone will later
stand on. One rope, used twice in opposite senses: first Earth is the weight that lifts Air, then
the stone is the weight that lifts Earth.

## Likely failures and how players recover

- **Loading the stone with the brake released, to ride it.** The obvious first move. The rope goes
  at once and pan B leaves for the loft empty. Recovery: Earth rides the goods lift down, pushes
  the stone off pan A (there is room west of pan A's landing to get behind it), the rope comes home,
  and the stone comes back up on the goods lift. About 25 s.
- **Sending Air up with the stone.** It works, but the stone is now in the cellar on pan A and
  Earth's own ride needs it. Recovery is the same fetch as above. About 25 s.
- **Letting the brake go from the hall lever** (Earth aboard, Air at the lever). Earth rises, Air
  is left in the hall with no way up. Recovery: Earth takes the chute down to the cellar, pushes the
  stone off pan A so the rope comes home, and the stone comes up on the goods lift again. Now
  Earth is the counterweight for Air, and the plan restarts properly.
- **Both on pan B.** It is one tile wide; Air on Earth's head makes 3 against the stone's 3, a tie,
  and nothing moves. Recovery: step off.
- **The stone pushed the wrong way.** West, it rolls back off the hall's end slope. East, it drops
  onto (or down) the goods lift, never past the bump. In the cellar, both ends are slopes. A lift
  or pan that comes down onto the stone waits on it and carries on once it is pushed aside
  (measured).
- **Spinning the turbine before Earth is aboard.** The release runs out and the brake shuts again;
  spin it again.
- Nothing can be lost for good: the stone cannot reach pan B's alcove, cannot be cornered, and
  every storey has a way back to the others.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`), each failing for the reason shown by `check`:

- **Earth loads the stone without the brake and runs for pan B:** pan B has gone before Earth is
  near it.
- **Earth goes first and Air lets the brake go from the hall lever:** Earth rides up, and Air,
  stranded in the hall, cannot get up pan B's tube.
- **Air boosts off Earth's head up pan B's tube** (the best of 132 timings in a sweep): Air's feet
  stop about two tiles short of the loft floor.
- **The stone pushed east towards pan B's alcove** (where it would be lost for good): the bump
  stops it on the goods lift.

Considered and argued:

- **The one-way chute** is at the loft's far east end and drops 14 tiles into the cellar, so no
  boost from anywhere reaches back up it. It used to land in the hall, where Earth standing on the
  stone could boost Air up it; it was moved for that reason.
- **Crossing pan A without riding it.** Under the hall's three-tile roof Earth's jump cannot clear
  pan A's two tiles (its head hits the roof), so from the start the only way east is down on the
  pan and back up on the goods lift. That is part of why Earth's first move is to be the
  counterweight.
- **A braked rope shudders by a pixel**, which is why pan B sits a step down in its alcove: the
  shudder is never a lip anybody walks into.

## What I tried to invent first

The target was a new idea, `load-height-sets-the-stop`: a lift wired *inverted* to a plate hung
over its own shaft rises until whatever it carries touches the plate, then hovers there (measured:
it settles within a pixel). The top of any load always arrives at the same height, so a stack of
bodies and crates would choose floors. It failed on three measured facts: a rider holding a
direction walks out of any one-tile side opening the lift passes on its way up, so floors cannot
be chosen by stack height; each body above you leaves you two pixels higher than the tile grid, so
only the top of a stack fits a one-tile opening; and objects can never leave a servo well
sideways, so a crate fed in is lost for good. So this level uses an idea no 2-player level had
used, rather than an invented one.

## Kinship with the campaign

The nearest campaign level is **Brake** (l70), a lift that has to carry the boulder, and
**Dumbwaiter** (l46). In both, the machine answers its load the moment it changes. Here the brake
separates loading from moving, so the loader can be the rider, and the release has to come from
upstairs. Among this repo's 2-player levels, **Steelyard**, **Rope Register**, **Mass Arithmetic**,
**Ratio Exchange**, **Ballast** and **Sash Weights** are rope levels too, but they are about what the
weights add up to; here the arithmetic is given away in the hints and the puzzle is the order of
counterweight, brake, load, board and release. **Handbrake** (3 players) introduced the brake; this
two-player version makes Earth the first counterweight instead of spending the stone on the light
riders, and makes the stone corner-proof.

# Living Stones

**Introduces:** a partner hanging at the top of a draught is a floor over a pit where nobody can
stand, and a step up a wall nobody can climb. The step can never use its own head, so the last one
up has to be brought by a stronger draught that the others work from above.

Four players (Fire, Water, Earth, Air), motor challenge on. Idea key `hanger-is-the-stepping-stone`
(coined here), with `quorum` and `invert-door`.

## The map

- **Bank A** (start, x 1-9), **moat 1** (x 10-12, sludge two rows down), **bank B** (x 13-23),
  **the well** (x 24, one tile wide, sludge at the bottom), **bank C** (x 25-38), whose floor is
  **four tiles above bank B**. A lip roof (rows 10-12 over x 21-23) leaves three tiles of headroom at
  the edge of the well.
- **Gentle draught** (1.54) in moat 1 beside bank A, always on. Only Air hangs in it (Fire and Water
  get no lift at 1.54, measured), and 1.54 is enough to hold Air with Earth standing on it.
- **Well draught** (2) in the well, on unless `high1` is pressed (inverted). Fire, Water and Air all
  hang in it, bobbing at the top of its column about a tile above bank B.
- **Updraft** (2.7) in the same column, rows 11-17, wired to the **keel** (heavy plate, first tile
  of bank B) and the three plates up on bank C, `required: 4`. Where the two draughts overlap the
  stronger one wins, so while it runs it carries whoever is in the well up past the top of the wall.
- A boulder in a three-tile pen on bank B (one-tile rock stoppers at x 13 and 17), one tile right of
  the keel (x 14). Only Earth can push it, and the stoppers keep it from ever being pushed into
  moat 1 or down the well, where it would float on the sludge for good. Everyone hops the stoppers.
- Gems: Fire's and Water's hang over moat 1 at row 11 (out of reach of any jump from a bank: only
  from a head hanging in the gentle draught); Earth's under the lip roof; Air's at the very top of
  the updraft (only the last one up passes it).

## The intended solution

1. Air walks into the gentle draught and hangs there.
2. Earth walks to the lip, jumps onto Air's head and from there into the pen on bank B, behind the
   boulder.
3. Earth pushes the boulder back onto the keel, and waits in the pen.
4. Fire, then Water, ride over moat 1 the same way, each jumping off Air's head through their gem.
5. Air steps back onto bank A, jumps to bank B and goes to the edge of the well under the lip roof.
6. Fire stands on Air's head there. Air walks into the well draught carrying him, Fire edges right
   against the wall and jumps off at the top of the bob onto bank C.
7. Air steps back out to the lip. Only then does Fire walk past the nearest plate to the far one
   (x 38): the nearest plate switches the well draught off, and anyone hanging there would drop.
8. Water the same way, to the middle plate (x 36).
9. Earth the same way (Air at 2.0 holds Earth up long enough). He takes the nearest plate (x 34)
   last. That switches the well draught off and completes the updraft's four inputs (keel boulder +
   three plates) at the same moment, so Air, still hanging in the well, is handed from the weak
   draught to the strong one and carried up past its gem onto bank C.
10. Everyone steps off the plates and walks home (Earth 28, Water 29, Fire 30, Air 26; the bank is
    two tiles high, so nobody passes anybody up there, and the order is nearest first).

Recorded solution: 35.7 s, par 120 s.

## Why each player is needed

- **Earth**: the only one who can move the boulder, and the keel is heavy. Earth cannot hold the keel
  himself, because three plates up top need three climbers, and without Earth there are only two.
- **Air**: the step. Air is the only one the gentle draught holds up, the easiest step in the well
  (Air hangs highest), and the climber count needs four bodies: three on plates, one in the well.
- **Fire** and **Water**: two of the three plates up top. With either missing, the updraft lacks a
  plate and the last one in the well can never come up.

Every one of the four bodies is counted: plates (3) + step (1). The boulder takes the keel.

## The insight

The one who is the step can never use its own head, so whoever is left in the well cannot climb.
The way up for the last one is a machine worked from above, and it needs everybody else already
up there and standing still. It also needs the boulder doing Earth's old job below, because Earth
is one of the three. And the plate that switches the well draught off must be taken last:
taken early it drops the step into the sludge, taken last it hands the step to the updraft.

## The interlock

The nearest plate on bank C is wired inverted to the well draught and is also one of the updraft's
four inputs. The first two climbers have to walk over it to reach the far plates, so the step must
already be out of the well (back on the lip, where it has to be anyway to fetch the next climber)
when they cross. The last climber takes it, and that single step both drops the support under the
step and lifts it. Earth holding the keel himself also costs the climb: the keel is Earth's job only
until the boulder is pushed onto it.

## Motor element

Two moments, both repeatable:
- Getting on a hanging step: stand on Air's head at the edge (under the lip roof nobody can jump
  onto a head that already hangs higher than the roof) and let Air walk you in.
- Jumping off at the top of the bob up a four-tile wall. Off Air's head it is comfortable; off
  Water's or Fire's head (they hang lower) only the very top of the bob is enough. A short jump
  usually comes back down onto the step, which is right against the wall; a fall into the well's
  sludge respawns the rider at the start, a walk and a ride back. Either can be tried again at once.

## Likely failures and how players recover

- **The first one up stands on the first plate he sees.** The well draught dies under the step,
  which falls into the sludge and respawns on bank A. Recovery: step off the plate, the step walks
  back (moat 1 is a three-tile hop or a glide for Air), about 15 seconds.
- **Earth stays on the keel.** Two climbers get up, but the third plate can never be held, and the
  step stays in the well. Recovery: Earth pushes the boulder onto the keel and climbs.
- **Trying to jump onto a hanging head from the lip.** The lip roof stops the jump at its height.
  Recovery: stand on the step before it goes in.
- **Earth boards Fire or Water in the gentle draught.** They get no lift there at all: whoever walks
  in falls into the sludge and respawns. Nothing is lost.
- Nothing can strand the level: the boulder cannot leave its pen, so the keel can always be held;
  nobody on bank C is stuck, because the updraft only needs the plates and the keel; and anyone who
  falls into sludge respawns at the start and can come back across moat 1.

## Shortcuts that were closed

All scripted in `solution.mjs` under `shortcuts`, and `check` proves each one fails:
- **Fire hangs in the gentle draught for Earth**: Fire gets no lift at 1.54 and drops in.
- **Air climbs from Water's head at the lip**: the lip roof caps the jump before Air is clear of it;
  Air ends up hanging in the well.
- **Air climbs from Fire's head just short of the lip roof**: Air runs into the roof's face and ends
  in the well.
- **Air jumps the wall alone**: 3.75 tiles is short of four.
- **No boulder on the keel, Earth climbs too**: the last plate taken drops the step into the sludge.

Not closed, on purpose:
- **Earth over moat 1 off a standing partner's head, or on Air's head while Air glides.** Both were
  seen to work while building (moat 1 is three tiles). They are other ways for a partner to carry
  Earth over, and change nothing about who is needed at the wall.
- **Fire or Water as the step in the well.** Off their heads the wall is only cleared from the very
  top of the bob; it is harder, and the count still needs all four.

## Kinship with the campaign

Nearest in spirit are **Grand Works** (a shaft that needs a thermal) and **Last Word** (a gale and
a gate that counts). Neither uses a hanging player as the step: there the draught carries the
player who rides it; here it holds a player in place so that somebody else can stand on them, and
the counting gate exists only to bring the step home.

What was tried first: hovering stones over two sludge moats with a far-plate swap. Air turned out
to glide a passenger about five tiles from a lip (measured), so no moat could force the stones; the
wall replaced the second moat, because height is where a hanging head beats a standing one.

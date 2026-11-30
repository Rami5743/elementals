# Escort — notes

**Introduces:** a fence that opens only where your partner says. Every door in a fenced corridor is
wired to a plate in a parallel lane that only the partner can walk, so at any moment the one gap in
the fence is the one the partner's position names. The escort carries the hole along, and the
walker can only be where the escort lets them. The level plays that idea three ways: wired straight,
wired as a mirror on a belt, and wired both ways at once.

Group: Fire + Water. Motor challenge: **on** (one moment, the treadmill in section B).

## The layout

- **Section A** (top left). Water's open lane (rows 3-5) runs above Fire's lava corridor (rows
  10-11, two tiles tall, lava floor). Four one-tile doors fence the corridor at x = 5, 8, 11, 14.
  Each is wired to the plate directly above it in Water's lane. Fire's gem is at the end of the
  corridor (x=16).
- **The hub** (x = 18-21). A shaft of one-way ledges at rows 8, 10, 12 and 14, two tiles apart, so
  anyone can climb up or drop down. It joins every lane: A's two lanes on the left; B's belt lane
  (top) and flooded lane (rows 10-11) on the right; and C's lava lane (rows 14-15) below.
- **Section B** (top right). A belt (speed 2.6, running right) floors Fire's lane, rows 3-5, x =
  22-37. Below it, Water's corridor (rows 10-11, water floor) is fenced at x = 25, 28, 31, 34. The
  four plates on the belt are three tiles wide and **wired mirror-wise**: the rightmost plate
  (36-38, at the wall) opens the *first* door (25), the next (31-33) opens door 28, the next
  (26-28) door 31, and the leftmost (22-24) the last door (34). Water's gem is behind the last
  door (x=36). At x=38 her corridor ends in a shaft that drops her into section C.
- **Section C** (bottom). Fire's lava lane (rows 14-15, x = 18-36, exit at 36) runs above Water's
  flooded lane (rows 18-19, x = 22-38, exit at 22). Each lane is fenced by doors wired to plates
  **in the other lane**, and the two are travelled in opposite directions: Fire goes right, Water
  goes left.
  - Water's plate at 38, where she lands, opens Fire's door 24.
  - Fire's plate at 26 opens Water's door 36.
  - Water's plate at 34 opens Fire's door 28.
  - Fire's plate at 31 opens Water's door 32.
  - Water's plate at 30 opens Fire's door 33.
  - Fire's plate at 35 opens Water's door 27.

## The intended solution

1. **A, straight escort.** Fire waits at the first door. Water walks along above him and stops on
   each plate in turn. The door under her opens, Fire steps through, and the door behind him
   shuts. Fire takes his gem and leaves by the hub.
2. Fire climbs the hub ledges to the belt lane. Water drops down the ledges to the flooded
   corridor and waits at door 25.
3. **B, mirrored escort on a treadmill.** Fire lets the belt carry him to the far wall. That plate
   opens Water's *first* door, so here he can stand still and Water steps through. From then on
   he walks **left, against the belt** (nets 0.6 px a tick), from plate to plate, while Water walks
   right under him. On each three-tile plate he has to keep working Left. If he stands still, the
   belt carries him off the plate in under a second and Water's door shuts in front of her. When
   Water is past the last door, Fire walks off the left end of the belt into the hub.
4. Water takes her gem and drops down the shaft into C. She lands on the plate that opens Fire's
   first door there. Fire drops down the hub to C's lava lane.
5. **C, mutual escort.** The two leapfrog in opposite directions. Fire goes through and stands on
   his plate to open Water's next door. Water goes through and stands on hers to open Fire's next
   door. They cross in the middle. Fire holds his last plate until Water is past door 27, then
   steps into his exit. Water walks on to hers.

Recorded solution: 31.3 s; par 66.7 s.

## Each player's role

- **Fire:** the walker in A, the escort in B (on the treadmill), and half of the leapfrog in C.
- **Water:** the escort in A, the walker in B, and the other half of the leapfrog in C.

## Why each player is needed

The liquid in each fenced corridor decides who can walk it. A's corridor is lava, so only Fire
walks it and only Water can be the escort. B's corridor is water, so only Water walks it and
only Fire can work the belt. C's lanes are lava and water, so each player is the only possible
key for the other. Nobody can hold their own fence open. Every plate is in the other lane, beyond
rock.

## The insight

An escort normally walks beside you. In section A that is what happens, and it teaches the
rule: the door under your partner is the open one. Section B breaks the habit. The plate for
Water's first door is at the **far** end of Fire's lane, so Fire has to go ahead, all the way to
the wall, and come back towards her while she goes forward. The belt that seems to be carrying
him away from his job is how he gets to the start of it. Section C then takes away the leader.
Neither player can go first for long, and each has to stop and be the key while the other
moves.

## Likely failures and how players recover

- **Fire stands still in B** (the motor moment). The belt slides him off the plate, and the door
  in front of Water closes. If she is under it, it rests on her and nothing breaks; otherwise she
  waits. Fire works back to the plate and the door opens again. The plates are three tiles wide,
  so a pause of about a second is free. The check's "everyone else waits" measure stays above
  0.75 s. The window is otherwise as long as Fire keeps working, which is the point of the
  section.
- **Fire treats B as a straight escort.** He stops at the plate above door 25 (the leftmost
  plate) and nothing opens under Water. The mirror wiring is the puzzle of B. Reading the doors
  as they open while he rides the belt to the wall shows the order.
- **Fire skips the belt and drops straight to C** (the plausible wrong plan: B's belt looks like
  a way past Water, not a job). Water is then stuck at door 25 and nobody opens Fire's doors in
  C. Fire climbs the hub ledges back up to the belt (every ledge is two tiles apart). This costs
  time, not the level.
- **Water drops into the hub before Fire is through A.** She climbs back up the same ledges to
  her lane.
- **In C, someone moves early.** They step off their plate, and the door the partner was going
  through shuts again. The partner waits for it to open again. Every door in C opens and closes as
  often as needed. The one one-way move in the level is Water's drop down the shaft at the end of
  B, and that happens only after B is finished. From there, C needs only Fire, who can always
  reach his lane from the hub.

## Shortcuts that were closed

Each of these is a script in `solution.mjs` that `check` runs, and each fails:

- **Fire walks the lava corridor without an escort.** He stops at the first closed door (x=4).
- **Water skips escorting and walks her own lane.** She stops at B's first door (x=24). Fire is
  still behind A's fence, so nobody is on the belt.
- **Fire skips the belt and goes straight down to his own lane.** Water stops at door 25, and Fire
  stops at his first door in C (x=23.7), because Water never arrives to stand on its plate.

Others were checked by design:

- Every fence door is two tiles tall in a two-tall corridor with a rock roof. Nothing can be
  jumped, and nobody can stand on a head.
- Players never share a lane with a fence they could prop for themselves.
- A body in a closing doorway only props the door that body is already passing through.
- On the belt, a jump leaves Fire where he is (airborne actors are not carried). That is a
  legitimate way to hold a plate, not a skip.

## Novelty

`node tools/novelty.mjs escort`: **PASS (invented)**, `fence-opens-under-the-escort`. The nearest
2-player levels by ingredients (Counterflow Exchange, Portcullis) share belts and plates far from
their doors. Neither has a fence whose open gap is the partner's position, and neither has a
mirror or leapfrog wiring.

## Kinship with the campaign

The nearest is **Portcullis** (`l56_portcullis`): "each plate is far from its gate; somebody has
to keep the gate from shutting". There, one gate is held from a distance. Here, a whole fence
is keyed by position, so the hold moves. In B the hold moves the opposite way to the walker, on
a belt that never lets the holder stand still. In C both players are holders at once.

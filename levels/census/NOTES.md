# Census

**Introduces:** two exact-count gates in a row, each counting only the plates in the two rooms
beside it, so the plates of the middle room count for both gates at once.

Water + Earth. Motor challenge off: nothing is timed, every gate stays as it is until somebody
steps on or off a plate, and the only jumps are one-tile hops over the sludge sill under each gate
(three tiles of floor on every landing) and two optional head-stacks for the gems.

## The layout

- **Three rooms, A | gate 0 | B | gate 1 | C.** Earth starts in A, Water in the middle of B, the
  crate in C, the exits at the far end of C.
- **Each gate is two doors in one doorway**, an ordinary one that opens at 2 pressed plates and an
  inverted one that shuts at 3: the gate is open for **exactly two**. Gate 0 counts the plates of
  A and B, gate 1 those of B and C. A sign says "Each gate: exactly 2 plates".
- **Plates.** A: two light plates side by side. B: a heavy plate beside a light one. C: a light
  plate in the corner of a one-tile dip that holds the crate, and a heavy plate on the far floor.
- **A body on the join of two plates presses both.** Earth on A's join is two keys; Earth on B's
  heavy|light join is two keys; Water on B's join is one (only Earth presses a heavy plate).
- **The crate lives in C's dip.** It can be pushed only along the dip, and once in the right-hand
  corner it sits on C's plate for good: nobody can get behind it to push it back.
- **Sludge under every door.** Nobody can stand in a doorway, so nobody can hold a door up on their
  head while the count changes.

## The intended solution

1. **Earth straddles A's join** (gate 0: 2, open).
2. **Water goes the wrong way**: back through gate 0 into A, past Earth.
3. Earth steps off to the doorway side; Water climbs on Earth's head for its gem, then **takes A's
   join** (gate 0: 2 again). Earth crosses into B.
4. **Earth straddles B's heavy|light join.** That is two keys for gate 0 *and* two for gate 1:
   gate 0 reads 4 (shut) until Water steps off A's join, and then 2.
5. Water crosses into B, hops over Earth, and goes straight on through gate 1 (Earth's join is
   also gate 1's two).
6. **Earth gives up a key**: off the join, onto the heavy plate alone (gate 1: 1, shut).
7. Water pushes the crate along the dip into the corner, **onto C's plate, for good** (gate 1: 2),
   and goes back into B.
8. Earth steps off (gate 1: 1) and Water takes B's light plate (2). Earth climbs on Water's head for
   its gem, which hangs over that plate, and crosses into C.
9. **Earth adds a key**: onto C's heavy plate (gate 1: 3, *shut*). Water steps off B's plate
   (gate 1: 2, open) and crosses last. Both walk to their exits.

Solved by the script in 30.8 s; par 90 s.

## Why each player is needed

- **Earth** is the only one who presses a heavy plate, so only Earth is two keys on B's join (the
  only way gate 0 and gate 1 are both open at once, which is how Water gets from A to C) and only
  Earth can be the third key in C that lets Water step off.
- **Water** is the only one who can be in A while Earth is not (Earth needs someone holding two
  in A to leave it), and the only one who goes back and forth between B and C to park the crate.
- Neither can cross alone: every crossing needs exactly two keys held by the *other* player (or the
  other player and the crate).

## The insight

A gate that opens for exactly two is shut by help: three keys are as bad as one. And the keys in
the middle room are counted twice, once by each gate, so the moment Earth stands on B's join both
doors open, and the moment it steps off both shut. The crossing is a trade of keys across three
rooms: Water has to start by going the wrong way (into A) because the only way out of A for Earth
is somebody standing on A's join, and the last crossing works only when the player already across
*adds* a key so that the last one can take theirs away.

## Likely failures and how players recover

- **"Everybody helps":** Water stands on B's light plate while Earth holds A's join, and gate 0
  reads 3: shut. Recovery: step off. (Scripted as a shortcut that must fail.)
- **Water goes ahead first:** gate 1 reads 0 with nobody in B or C, and Earth in A cannot help.
  Recovery: none needed, nothing changed.
- **Earth follows Water into C straight off B's join:** gate 1 reads 0 the moment Earth steps off,
  and the crate is not on its plate yet. Recovery: Earth goes back onto the join. (Scripted.)
- **Earth stays on B's join while the crate goes on:** gate 1 reads 3 and Water is shut in C.
  Recovery: Earth steps onto the heavy plate alone.
- **The last crossing:** Earth in C waits for the gate to open for Water and it never does (Water
  on B's plate + the crate = 2, but stepping off makes 1). Earth has to step onto C's heavy plate,
  which first *shuts* the gate. Recovery: just do it.
- **The crate pushed too early or too far:** it can only ever reach its corner, and the corner is
  where it is needed. Every reachable arrangement of the two players and the
  crate can still be finished (checked by exhaustive search over the plate states).
- **A hop over the sludge while a partner changes the count:** the door can come down on the
  hopper. Players are standing still on plates whenever someone crosses, so this needs a partner to
  move mid-hop; it costs a restart, not the level.

## Shortcuts that were closed

- **Holding a door up with a body.** The tile under each gate is sludge: a body reaching over it
  dies. (Scripted: Water tries to stand in gate 0 and dies.)
- **Three keys instead of two** (Water helping from B). Gate 0 shuts at three. (Scripted.)
- **Earth into C without the crate on its plate.** Gate 1 counts nothing. (Scripted.)
- **The crate as a second key elsewhere.** It never leaves C's dip, and inside the dip it can press
  nothing but C's plate.
- **Jumping a gate.** Every gate is rock from its lintel to the ceiling, so not even a jump from a
  partner's head gets over.
- **Water presses a heavy plate / a stack presses a plate.** Water weighs one, and a rider on a head
  presses nothing.
- **The gems from the floor.** Water's gem is one tile out of Water's reach and Earth's out of
  Earth's; each is reached from the partner's head where the partner is already standing.

## Kinship with the campaign

The nearest campaign level is **Bellows** (`l15_bellows`): two players hand a door back and forth.
In Bellows each switch opens something; here no plate opens anything on its own. A gate reads the
count over two rooms, too many keys shut it, and the middle room's keys are read by both gates at
once, so the order is a small arithmetic puzzle rather than a relay.

This level tried for an invented idea and got one: `middle-room-counts-for-both-gates`, coined in
`tools/ideas.mjs`. It builds on `exact-count-gate` (Lock Flight, 3 players) and
`seam-is-two-keys` (Straddle, 3 players), neither used before at 2 players.

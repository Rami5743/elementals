# Trapdoor Row

**Introduces:** every exit is at the bottom of a pit under a trapdoor that opens only while partners
stand on its plates, three for the first, two for the next, one for the next, so going home is the
one move that never helps anyone again, and the homes have to go in falling order of holders.

The party starts in a hall. A shaft at x=12 drops into a corridor one tile high (nobody jumps,
nobody passes anybody) that runs over four pits: Air's at x=17, Earth's at 22, Water's at 27,
Fire's at 32. Each pit is shut by a one-tile trapdoor, and a home is reached only by standing on its
trapdoor while it opens.

- Fire's trapdoor (32) opens while **three** plates are held: 30 on its left, 34 and 36 on its right.
- Water's (27) opens while **two** are held: 24 on its left (a **heavy** plate) and 29 on its right.
- Earth's (22) opens while **one** is held: 19, on its left.
- Air's (17) has no plate at all: it is worked by a **lever at the bottom of Fire's pit**.

The corridor's far end opens into a lift shaft; the lift loops between the hall and a return tunnel
under the pits, so anyone can leave the corridor at the far end and drop in again at the near end.
Each pit (Fire's included) has a way out at the bottom: a timed button (in Fire's pit, the lever)
opens a side door into a drain that falls to the return tunnel.

## The intended solution

1. Drop into the corridor in the order **Air, Water, Fire, Earth** (Air and Water may swap). Air
   walks to 36, Water to 34, Fire onto his trapdoor at 32, Earth, last, onto plate 30.
2. Three plates are held: Fire's trapdoor opens and Fire is home.
3. Earth walks left over Water's shut trapdoor to the heavy plate at 24; Water walks back to 27;
   Air walks back to 29. Two plates: Water is home.
4. Earth's plate (19) is on the far side of Earth, and nobody passes in the corridor, so **Air goes
   round**: off the corridor's far end into the lift shaft (taking its gem on the way down), up on
   the lift, along the hall, down the shaft again, and over Earth's trapdoor to 19. Earth walks onto
   his trapdoor at 22 and is home.
5. Nobody is left to hold anything. **Fire, from the bottom of his pit, pulls the lever**: Air's
   trapdoor opens, Air walks left onto it and everyone is home.

About 38 s scripted; par 100 s.

## Why each player is needed

- **Fire** is the one whose home needs everybody else, and once home he is the only one who can
  reach the lever that lets Air in. Without him nobody opens Air's trapdoor.
- **Water** is the third holder Fire's trapdoor needs.
- **Earth** is the only player heavy enough for plate 24, so Water cannot go home without him, and
  he is a holder for Fire.
- **Air** holds for Fire, for Water and for Earth: the only player who is still out after three
  homes, and the one who has to go round by the lift.

`check` confirms the level cannot be finished while any one of them waits in their own door.

## The insight

Going home is a cost, not a reward: each home takes away a holder, so the homes are paid for in
falling order of holders (three, two, one, none). The one-holder trapdoor right at the start of
the corridor is the trap. The second thought is about the corridor: you can only hold a plate on
the side of a trapdoor you are already on, so the order you drop in decides who can hold what. The
heavy plate on the near side of Water's trapdoor means **Earth has to go in last**, behind Fire, and
then Air ends up on the wrong side of Earth and has to come round. Last of all, the player who
went home first is the one who lets the last player in.

## Likely failures and how players recover

- **Earth goes home first**, because his trapdoor needs only one holder and it is the first one
  reached. Then Fire's trapdoor can never get its three. Earth presses the button at the bottom of
  his pit, walks out through the side door, drops to the return tunnel and rides the lift back up.
- **Earth drops in early** (not last), so he ends up on the far side of Water's trapdoor and
  cannot reach the heavy plate at 24. He walks off the corridor's far end and comes round by the
  lift; it costs one lift ride.
- **Air tries Water's heavy plate.** It does nothing; Earth has to be there.
- **Someone falls into the wrong pit** (an opened trapdoor they were standing on). The button at
  the bottom opens the side door; drain, return tunnel, lift. In Fire's pit the lever does the same
  job; it also flips Air's trapdoor, so it is pulled again (by Fire, once home) to set it right.
- **Fire pulls the lever too early.** Air's trapdoor then stands open at the start of the corridor
  and the next one to walk past falls in; they come out by the button. Fire pulls it again.
- **Falling down the lift shaft while the lift is above.** The shaft bottom is a sill at the return
  tunnel's level, so the faller just walks away, and the lift, which never crushes, carries on.

Nothing can be lost for good: there are no objects, every door that matters is held, toggled or
timed, and every pit has a way out.

## Shortcuts that were closed

- **Holding a trapdoor with fewer players than its plates.** There are no crates or stones, the
  plates of each trapdoor are never next to each other (no one body over a seam holds two), and the
  only adjacent pair (29 and 30) belongs to two different trapdoors. Script: *Earth goes home first
  on the one-holder trapdoor*; Fire then stands on his trapdoor with two holders and it stays shut.
- **A light player on the heavy plate.** Script: *Air stands in for Earth on the heavy plate of
  Water's trapdoor*; Water waits on the trapdoor and it stays shut.
- **Getting home from below.** The drains under the side doors are four tiles deep and Air jumps
  3.75; the side doors are opened only from inside the pits. Script: *Air jumps up the drain into
  its own pit from the return tunnel*; it never gets in.
- **Jumping or passing in the corridor.** The corridor is one tile high everywhere except under the
  drop shaft at x=12, five tiles short of the first trapdoor.
- **Coming in at the far end.** A rider can step off the lift into the corridor's far end as it
  passes; that only ever puts them on the right of everyone, which never helps, since every plate
  the stranded holder needs is on the left.

## Kinship with the campaign

The nearest campaign level is the four-player quorum family (a door held by several partners on
plates at once). There a quorum opens a way and everyone walks through it; here each quorum lets
exactly one player go home, and that player is gone from every later quorum, so the puzzle is the
order in which the party spends itself. Of this repo's levels, *No Passing* shares the one-tile
corridor in which nobody overtakes; *Homecoming* also makes being home matter, but there a home is
a plate that keeps holding doors, while here a home is the one place from which you hold nothing
(except the lever that lets the last player in).

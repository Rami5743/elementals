# Stopwatch

**Introduces:** a dial — a crate riding a slow shuttle past three hanging plates — that runs only
while somebody holds a button, so the dial is set by letting go on a mark; and both buttons are at
the bottom of wells that open only when the hand points at them.

Fire + Water. Motor challenge on: one precise moment, letting go of a button while the hand is on
the middle mark (a window of about 110 ticks, 1.8 s, plainly visible on the dial at the top of the
screen). Missing it costs a trip of the hand to the end of the slot and back, about ten seconds,
never the level.

## The layout

- **The dial**, in a sealed slot along the top: a crate on a one-tile loop shuttle (10 tiles of
  track, 0.5 px a tick, a second's pause at each end), and three plates hung in the slot as its
  marks — **A** at the left end, **B** in the middle, **C** at the right end. The hand starts on C.
  The shuttle runs only while one of the two hold buttons is held, and stops dead where it is the
  moment nobody holds.
- **Upper hall** (both spawn here). At its left end **well 1**: a two-tile mouth in the floor, a
  six-tile drop, the first hold button and Fire's gem at the bottom. Its only way out is a fan up
  the mouth that blows while the hand is on **A**. Near the right end, a one-tile **hatch** in the
  floor over a shaft into the lower hall: open while the hand is on **B**.
- **Lower hall.** At its left end **well 2**, the same shape: the second hold button, Water's gem,
  a fan that blows while the hand is on **C**. At its right end the **gate** to the exits, also
  open on **C**.
- So only one way out of anything is open at a time: well 1 on A, the hatch on B, well 2 and the
  gate on C. And the dial can only be turned from the bottom of a well.

## The intended solution

1. **Fire jumps into well 1** — while the hand is on C its fan is still — takes his gem and holds
   the button. The dial starts towards A.
2. Water waits on the hatch. **The hand crosses B and the hatch opens under her**: she drops into
   the lower hall. (Fire need not stop the hand; he just keeps holding.)
3. **Water jumps into well 2**, takes her gem and holds her button too. The hand reaches A, Fire's
   fan blows, **Fire lets go and rides out** into the upper hall, and goes to stand on the hatch.
4. Now Water alone turns the dial. The hand has turned at A and comes back towards C. **Water lets
   go while it is on B** — the precise moment. The hatch opens and Fire drops into the lower hall.
5. **Water holds again until the hand reaches C.** Her fan and the gate open together: Fire walks
   through the gate, Water rides out of her well and follows. Both home.

The solution script takes 34 s.

## Why each player is needed

Whoever holds a button is at the bottom of a well, and the well opens only on its own mark (A for
well 1, C for well 2), while the way from the upper hall to the lower one opens only on B. So the
player who turns the dial can never be the one who walks through what it opens: one player alone
either stays upstairs or stays down a well. Fire and Water are physically identical here; the
roles are which well each is in, and they could be swapped.

## The insight

**The holder is the prisoner.** The button you hold to open the way for your partner shuts you in;
the only person who can let you out is the partner you just sent away, and they can do it only by
climbing down a hole of their own and turning the dial back — away from the gate that has just
opened in front of them.

The interlock: every turn of the dial strands its operator, and the step that frees Fire (the hand
back to A) shuts the hatch Water came through and moves the hand off C, the mark that would have
let her out and opened the gate.

## Likely failures and how players recover

- **Fire stops the hand on B for Water and then tries to follow.** He is at the bottom of well 1
  and its fan is still. Recovery: he holds again; the hand runs on to A eventually, and in the
  meantime Water has gone down.
- **Water, in the lower hall, waits for the hand to reach C and walks out through the gate.**
  Fire is now upstairs with nobody to turn the dial for him. Recovery: Fire runs the hand round to
  C again from his well, Water walks back through the gate and goes down well 2.
- **Water overshoots B** in step 4. The hand goes on to C (her own fan blows — she must not take
  it) and comes back; she lets go on B the next time round.
- **Fire falls into well 1 by accident, or Water into well 2.** Every well has its own button, so
  whoever is in one can always run the hand to their own mark and ride out. Nothing in the level
  can be lost: the crate is sealed in its slot, the hatch and gate only ever open and shut.

## Shortcuts that were closed

- **Climbing out of a well on the wrong mark.** The wells are six tiles deep; the best jump is
  2.7. Scripted: *Fire stops the hand on B himself and climbs out* fails, Fire never leaves well 1.
- **A partner as a step.** From a head the jump is about a tile higher, still three tiles short.
  Scripted: *Fire jumps out of the well from Water's head* fails the same way.
- **Water going home first.** Scripted: *Water goes home through the gate on C, leaving Fire
  upstairs*: Fire gets out of his well on A, but the hatch never opens again with nobody at a
  button.
- **Holding a door on your head.** The way from the upper hall to the lower is a hatch in the
  floor, not a door in a wall: nobody can stand under it, so nobody can prop it while the hand
  moves on. The wells have no doors at all, only fans. The gate to the exits is an ordinary door,
  but it opens only on C, which is also the mark that lets the last player out, so propping it
  gains nothing.
- **Walking back up.** The hatch shaft is six tiles high; the lower hall is one-way, which is fine
  because nobody ever needs to go back up.

## Kinship with the campaign

Nearest: **Catch the Lift** (`l58`, a lift on its own schedule that does not wait) and, in this
repo, **Lantern** (a switch halfway up a ride ends the ride halfway). Both are about where a moving
machine is when you act. Here the machine moves only while you hold it, so its position is a
setting the player chooses by letting go, it drives every door in the level at once, and the hand
that sets it is always the one shut in.

# Low Lintel — notes

**Introduces:** a door that comes down onto somebody stays at their height, and only ever comes
down. Water, Earth and the stone are 30 px tall; Air and the crate are 28 px. So a doorway held
open by a body lets anybody follow a tall doorstop, but nothing taller can follow Air or the crate.

Water + Earth + Air, motor off. Solve 31.4 s (par 80 s). One gem each.

## The map

- **First room** (x 1–9, rows 16–18). Earth and Water start here, with the crate (x 3) and the
  **plate** (x 5, light). The plate holds up **both** doors at once: the **lintel** (x 18) and the
  **inner door** (x 24). Each is three tiles tall under rock, so it reaches the roof.
- **The lake** (x 10–14), water under a roof one tile high: nobody can jump over it or into it.
  Water wades it. Everyone else crosses it only while it is ice, and it is ice only while Water
  stands on the **freeze pad**, which lies in a small pit (x 31–32) at the far end, beyond both
  doors. The pool thaws half a second after she steps off.
- **Between the doors** (x 19–23). Air starts here.
- **Last room** (x 25–34). The stone starts here, already sitting on the **heavy plate** (x 29).
  Next to it is the **light plate** (x 28). The **gate** (x 35) needs both plates held at once,
  and its sill is a tile of sludge, so nobody can stand under it to hold it. The exits are beyond.

## The intended solution

1. Earth stands on the plate. Both doors go up. Nothing else on this side can hold it: the crate
   would be the natural key, but Air, who must bring the crate later, is on the other side of the lake.
2. Water wades the lake, goes through both doors and down into the pit onto the freeze pad. The lake
   freezes and stays frozen from here to the end.
3. Air crosses the ice into the first room and gets round Earth and the crate to the crate's left.
   Earth steps off the plate and Air pushes the crate onto it. The doors dip for a moment and go
   back up. Now the crate holds them.
4. Earth crosses the ice and goes through both doors to the last room. It hops over the stone and
   pushes it **back off its plate**, leftwards, until it stands in the inner doorway. Then it hops
   back over the stone and returns to stand in the lintel's doorway.
5. Air pushes the crate off the plate. Both doors come down: the lintel onto Earth's head, the
   inner door onto the stone. Air pushes the crate over the ice to the lintel.
6. Earth walks out from under the lintel with the crate pressed behind it. The lintel sinks 2 px onto
   the crate. Air pushes the crate through and follows (28 px under a 28 px gap). The lintel shuts
   behind Air.
7. With the crate still pressed behind it, Earth pushes the stone out of the inner doorway and on to
   the heavy plate. The inner door rests on Earth, then on the crate, then on Air. Air pushes the
   crate onto the light plate. The gate opens.
8. Earth, then Water, then Air jump the sludge sill into their doors.

## Why each player is needed

- **Water** is the only one who can wade the lake while it is unfrozen. She is the only one who can
  freeze it, and she has to keep doing so from the far end, so she can never be under a door.
- **Earth** is the only one who moves the stone and the only other 30 px body. With Water on the pad,
  it is the only possible doorstop for the lintel. It also has to fetch the stone and push it the
  last stretch.
- **Air** is the only one who can follow the crate under a door that has come down onto it. The crate
  is the only thing that can hold the plate at the end, because Earth is under the lintel and Water
  is on the pad. And the crate is needed on the light plate, so it has to leave its post last with
  Air behind it. (Air holding the plate itself also works: Earth then brings the crate through early,
  and Air crosses last behind Earth. Either way it is Air who leaves the plate.)

`check` confirms each of the three is needed: the level cannot be finished with any one of them idle
in their door.

## The insight

When the plate is let go, each door has to be standing on something, and what it stands on decides
who comes after. One plate holds two doors, so two doorstops are needed. Water is pinned to the
pad, and Air and the crate are too short to hold a door for anyone taller. That leaves exactly
Earth and the stone, and the stone has to be **taken back off its plate** to do it. Then the train
through each door has to run tallest first: the stone, Earth, the crate, Air.

**The interlock:** the moment the crate leaves the plate, both doors drop. Nobody can ever press
that plate again, because everybody is about to leave that room. And Water cannot let go of the pad
until Air is over the lake. So everything has to be in place before the crate moves.

**Counter-intuitive steps:** the stone starts on its plate, apparently solved, and has to be pulled
back off it. Air, the fastest, has to go last. And Earth, the obvious holder of a plate, has to hand
the plate over to a crate.

## Likely failures and how players recover

- **Leaving the stone on its plate** (the obvious plan). When the crate leaves the plate the inner
  door drops to the floor. Earth, Air and the crate are then shut between the doors, with nobody left
  in the first room to press the plate. This cannot be undone: the third hint says so, and the party
  restarts. It is scripted as a shortcut that must fail.
- **Air under the lintel, Earth pushing the crate.** The lintel comes down onto Air, then onto the
  crate at 28 px, and Earth (30 px) cannot follow. Earth is left in the first room. It can press the
  plate again, but then needs a doorstop that is not Water (on the pad) or Air (too short). So this
  also means a restart, and is also a shortcut that must fail.
- **Water as the doorstop.** The lake thaws the moment she leaves the pad. Earth and Air cannot cross
  it under the one-tile roof, and nothing happens. She goes back to the pad: this costs only time.
- **Earth leaves the plate before the crate is on it.** The doors drop with nobody under them. Earth
  steps back on, or Air finishes pushing the crate on: this costs only time.
- **Stepping out from under a door too early.** If Earth walks on before the crate is pressed behind
  it, the door drops to the floor in front of the crate. Before the crate has left the plate, a
  partner just presses it again. After that, it is the restart above. That is why the second hint
  says the door waits on whoever is under it.

## Shortcuts that were closed

- **The lake** has a roof one tile high, so nobody can jump over it, and nobody standing on a crate
  floated into it can jump either.
- **Every door reaches the roof.** The lintel and the inner door are three tiles tall under rock, so
  nobody hops one from a partner's head.
- **The gate** stands over a tile of sludge, so nobody can stand under it to hold it for the others.
  It needs both objects on its plates. Earth on the heavy plate opens it, but leaves Earth behind it.
- **Scripted, and each fails for the stated reason** (`solution.mjs`, `shortcuts`):
  - *The stone stays on its plate*: Earth ends up shut between the doors (could not reach x 33).
  - *Air holds the lintel and Earth brings the crate under it*: Earth is stopped at x 17.6 by the
    lintel, which has come down onto the crate.
  - *Water holds the lintel instead of freezing the lake*: Earth walks into the thawed lake and drowns.

## Kinship with the campaign

The nearest campaign level is **Portcullis** (`l56_portcullis`): each plate is far from its gate, and
somebody has to keep the gate from shutting. There a body under a gate is the answer. Here it is only
the start: a body under a gate is a doorstop of a particular **height**. The door never rises again
on its own, so the puzzle is who holds which door, and in what order the rest go under it: the stone
as a doorstop of its own, the crate and Air at the back. Neither Portcullis nor any level in this repo
uses the height of what holds a door.

I tried a plate in a one-tile water pocket first, so that only the crate could hold it. A body that
reaches the plate is already over the water and dies, and nothing could push the crate back out
without standing on the water. So the plate went back onto the floor. Instead, the order is forced by
who has to be where: Water on the pad, Earth under the lintel, Air on the far side at the start.

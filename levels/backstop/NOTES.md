# Backstop (`backstop`): Fire + Water

**Introduces:** a belt that runs only while a plate on its own surface is pressed, so it carries off
whatever presses it. The plate holds only against something jammed on the shut little door at the
belt's end, and opening that door is what lets the jam through.

## The machine

At the end of a one-tile-high throat a two-tile belt (3.3 px a tick, faster than Fire or Water
walks) lies under a plate, and the throat is closed by a one-tile **little door**. The plate drives
the belt *and* the **gate** to the loft, fourteen tiles away. The little door is worked only by a
**lever** in the loft, behind a wall of flames.

- Step on the plate and the belt starts, carries you into the little door and holds you there. The
  roof is too low to jump and the belt beats your walk: **whoever holds the plate is pinned.** While
  they are pinned the gate stands open.
- Open the little door and the belt carries the jam one tile on, through the doorway. It leaves the
  plate, the belt stops and **the gate drops** in the same instant.
- With the door open nothing can hold the plate at all: whatever steps on it is carried through.
- A crate does the job without being trapped, but only against a shut door.

## The intended solution

1. **Fire** walks into the throat and onto the plate. The belt pins him against the little door; the
   gate opens.
2. **Water** goes through the gate, rides the loop lift up to the loft, puts out the flames (water
   gem) and pulls the lever. The little door opens, the belt carries Fire through it into the far
   room, and the gate shuts behind Water. She is locked in the loft until a crate does Fire's job.
3. Fire takes the fire gem and steps onto the grate of the room lift, which rises while anything is
   aboard. In the corridor above, the crate sits **beyond** the lift shaft.
4. Fire hops over the crate and shoves it back into the shaft. It lands on the lift, which (because
   something is aboard) carries it back up flush with the floor. Fire pushes it across and on to the
   chute, and follows it down. The always-running feeder belt in the bay carries the crate to the
   mouth of the throat.
5. **Water pulls the lever again** and shuts the little door. This is the counter-intuitive step:
   the door she opened to let Fire out has to be shut again, because the crate needs something to
   lean on.
6. Fire pushes the crate onto the plate. The belt jams it against the shut door, the plate stays
   pressed and the gate opens, this time with nobody pinned.
7. Fire goes up through the gate and the loft lift; both go home.

Recorded solution: 33.5 s (par 120 s).

## Why each player is needed

- **Fire** is the only one who can be released usefully. Whoever holds the plate first has to
  be set free by the other pulling the lever, and Fire cannot get past the flames to the lever, so
  Water has to be in the loft and Fire on the plate. Fire then does the whole crate round.
- **Water** is the only one who can reach the lever (the flames), and she has to work it twice: once
  to release Fire, once to shut the door for the crate.
- **The crate** is the only jam that does not trap whoever makes it, which is the only way the gate
  can be open while both players walk through it.

## The insight

The plate is not a plate you stand on; it is a plate you get **jammed** on. The door at the end of
the belt decides whether it can be held at all: shut, anything on the plate stays and holds it; open,
anything on it is carried off. So the door does two opposite jobs: opening it is the only way out
for a pinned holder (and it shuts the gate behind your partner), and shutting it again is the only
way the crate can take the holder's place.

## Likely failures and how players recover

- **Water steps on the plate and Fire goes up.** Fire reaches the flames and cannot pass. Water is
  still pinned and the gate is still open, so Fire walks back down and they swap. Costs a minute.
- **The holder tries to step off.** They cannot: belt and low roof. They wait for the lever.
- **Water forgets to shut the door again.** The crate is carried off the plate into the doorway and
  the gate stays shut. Fire pushes it on through into the room, shoves it onto the room lift's
  grate (it rides up by itself and waits at the top), climbs the updraft at the far end of the room,
  and sends it down the chute again once Water has shut the door. Costs about twenty seconds.
- **The crate is shoved down the room lift on its own.** It rides up and parks at the top; Fire
  takes the updraft and pushes it off. The updraft exists for exactly this.
- **Fire tries to shove the crate onto the plate from the far room.** Standing in the doorway he is
  on the belt too, and it beats him. The plate only flickers while he keeps shoving.
- **Somebody walks into the throat behind a pinned partner.** They stand on rock, not on the belt,
  and walk back out. Two players cannot both be pinned.

Nothing in the level can be lost: the crate always comes back round (room lift, corridor, chute,
feeder belt), and the feeder belt stops it being cornered in the bay, where the hall floor is one
tile higher so the crate cannot be pushed into the hall at all.

## Shortcuts that were closed

All four are scripted in `solution.mjs` and fail in `check` for the reason given:

1. **Water holds the plate and Fire goes up.** Fire cannot pass the flames (`fire could not reach
   x=12`).
2. **The little door is left open for the crate.** The crate is carried into the doorway, the gate
   stays shut (`fire could not reach x=3.5`).
3. **Fire steps off the plate and follows Water up.** He is pinned at x=18.7.
4. **Fire pushes the crate onto the plate from the far room while Water shuts the door on it.** The
   gate is shut when he gets round to it.

Also checked by hand:

- **Holding the gate with a body.** The gate is fourteen tiles from the plate and the lever is in the
  loft, so nobody can prop the gate and work the release at once.
- **Reaching the corridor or the loft without the machines.** The corridor floor is nine tiles above
  the bay and the hall has its own roof; a boost reaches about 7.4. The loft is walled off from the
  corridor by rock.
- **The room lift as a crate trap.** It rises while anything is aboard, so it never comes down onto
  something waiting on its grate, and nothing can get under it.

## Kinship with the campaign

The nearest campaign levels are **Box Relay** (a crate stands in for whoever holds a plate) and
**Furnace Line** (a belt carries the crate). Neither has a plate that can be held only by a jam:
here the crate substitutes for the holder only when the door is shut, and the release of the
first holder is the very thing that shuts the gate. In this repo, **Service Lift** (a crate
substitutes for the plate holder) and **Doorstop** (shut a door on your wedge) share words with the
core tag. In Service Lift the crate simply sits on a plate. In Doorstop the wedge holds a door open.
Here the wedge holds a *plate* down and needs the door *shut*, and the plate is on a belt that would
otherwise throw it off.

**Invented first:** the core idea is new to the vocabulary (`belt-plate-held-only-by-a-jam`); the
novelty check passes as *invented*.

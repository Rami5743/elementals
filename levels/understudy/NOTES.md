# Understudy

**Introduces:** the last gate is keyed in the first room. Water's pool, where everybody starts,
holds the key to the first gate and to the last one, so Water can only leave by leaving a stand-in
on her key, and the only stand-in (a crate that floats) starts at the far end of the level. The
whole party has to carry it back, through two gates whose sills are other people's liquids, before
anyone can go home.

Fire + Water + Earth, motor challenge **off**: nothing is timed, every gate is held for as long as
anybody likes, and every hop is over a single tile.

## The map

- **Four rooms in a row** along one hall (floor row 18), split by three gates that reach the
  ceiling. Each gate stands over a one-tile **sill** of liquid, so nobody can stand in a doorway
  to prop it except the sill's owner (see shortcuts):
  - **gate 1** (x13) over **mud**: opens on **Water's key**;
  - **gate 2** (x21) over **lava**: opens on **Fire's key** or **Earth's key**;
  - **gate 3** (x32) over **sludge**: opens on **Water's key** or **Fire's key**.
- **Room 0** (start): Water's pool (x2–4) in the floor at the dead end, her key hung over its
  middle tile (x3); and Fire's lava in a trench two tiles down under a plank (x7–9), his key in
  the trench (x8), with his gem.
- **Room 1** (x14–20): empty but for Water's gem, a jump up.
- **Room 2** (x22–31): Earth's mud in a trench under a plank (x25–27), his key (x26) and gem in
  it; and the **crate** at x28, past the trench.
- **Room 3** (x33–38): the three exits.

A crate floats on any liquid flush with the floor, at floor height, so it can be pushed over a
pool or into a sill like over floor; but whoever pushes it has to follow it. Nobody but a liquid's
owner can follow it into that liquid, so a non-owner can only push it onto the first tile, and
the planks keep it out of the trenches altogether. The only key it can ever hold is Water's.

## The intended solution

1. Fire drops into his trench (gem) and holds the lava key: gates 2 and 3 open. Water wades onto
   her key: gate 1 opens.
2. Earth walks through to room 2 (the mud sill is his) and drops into his trench (gem) and holds
   the mud key, so gate 2 stays open without Fire.
3. **Fire gives up his key** (gate 3 shuts, gate 2 stays open on Earth's) and walks to room 2,
   along the plank over Earth, hops the crate and pushes it back over the plank and through the
   lava sill (only Fire can follow it there) into room 1.
4. Fire hops back over the crate, goes home through gate 1 (still Water's) and **takes his lava key
   back**, so that gate 2 stays open while Earth leaves the mud.
5. Earth climbs out, hops the lava sill and pushes the crate on through the mud sill (only Earth
   can follow it there) to the floor beside Water's pool, then goes straight back to his mud key
   (gate 1 is Water's, gate 2 Fire's).
6. Water steps off her key, hops the crate and pushes it out onto her key from inside her pool:
   it now holds gates 1 and 3. She walks to her exit: gate 1 on the crate, gate 2 on Fire, gate 3
   on the crate.
7. Fire leaves his key last but one: gate 1 on the crate, gate 2 on Earth's mud, gate 3 on the
   crate. Then Earth climbs out and goes home through gate 3, held by the crate.

About 40 s scripted; par 110 s.

## Why each player is needed

- **Water** is the only one who can stand on her key, and her key is the only thing that opens
  gate 1. Without her nobody leaves room 0.
- **Fire** is the only one who can push the crate through the lava sill under gate 2 (it sticks
  there for anybody else), and his key is what lets Earth leave room 2 the first time.
- **Earth** is the only one who can push the crate through the mud sill under gate 1, and his key
  is the only other way to hold gate 2 while Fire is out of his trench.
- `check` confirms none of the three can idle in their exit and still have the level finished.

## The insight

The key for the way out is in the room you start in, so the person who holds it is the one person
who cannot use it; the cure is a stand-in, and the stand-in is at the wrong end. The level is
carrying the crate *backwards*, and each leg of the trip is somebody else's: at each sill the one
who can push it is the one who is not holding the gate it goes through. So Fire hands his key to
Earth to fetch the crate, and Earth hands it back to Fire to push it on.

## Likely failures and how players recover

- **Everybody runs for the exits.** Fire on lava and Water on her key open gates 2 and 3 and 1,
  Earth can get to room 3, and then nobody else can: whoever leaves a key shuts a gate. Earth can
  always walk back (gates 3 and 2 open on Fire's key), so it costs only time.
- **Fire fetches the crate without trading keys.** If he leaves the lava with Earth not on the mud,
  gate 2 shuts in front of him. He goes back and waits for Earth to take the key.
- **Fire tries to push the crate all the way home himself.** It sticks in the mud sill under
  gate 1 (proved in a shortcut). Earth, standing in the mud, can push it on, or Fire pushes it
  back out the way it came.
- **Earth leaves the mud before Fire is back on his key.** Gate 2 shuts with Earth in room 2 and
  the crate in room 1; Earth goes back to the mud, Fire to the lava, and they carry on.
- **Somebody shoves the crate at Water's pool from the bank.** It only reaches the first tile, not
  the key (proved in a shortcut); Water wades round it and pushes it on herself.
- **The crate pushed into a sill by the wrong player.** It waits there, holding nothing; the
  sill's owner pushes it on or back. Nothing in the level can lose the crate: the planks keep it
  out of the trenches and it can never reach the sludge under gate 3.
- The model of the level (rooms, keys, who may push the crate where) was searched exhaustively:
  every state players can reach can still be finished.

## Shortcuts that were closed

- **Propping a gate with a body.** Every doorway is a one-tile sill of liquid, so nobody stands
  under a gate to hold it but the sill's owner, and a follower would have to step into that
  liquid. Scripted: Earth stands in the mud sill under gate 1 so that Water can leave her key and
  ride through on his head; the door comes down on him long before she gets there.
- **Skipping a leg of the crate's trip.** Scripted: Fire pushes the crate on through the mud sill;
  it sticks in the sill at x13.
- **Posting the crate without its owner.** Scripted: Earth shoves the crate at Water's pool from the
  bank and Water walks off; the crate is on the first tile, not the key, and gate 1 stays shut.
- **Jumping a gate.** Every gate reaches the ceiling (rows 14–17 under a rock roof), so no stack
  gets over one.
- **Using the crate as a step or a hat.** There are no one-way ledges it could stand on to be
  picked up, and the planks are only crossed on foot; nothing in the level is out of reach without
  a jump that anybody can make.

## Kinship with the campaign

The nearest campaign levels are the box relays (a crate handed along to stand on a plate in
place of a player). Here the crate is not carried forward to the next plate: it has to be carried
back to the very first one, the plate of the player who opened the way for everybody else, and the
liquid under each gate decides who can carry it through. The nearest level in this repo is
**Pontoon**, where a float moves only for whoever can stand in the liquid beside it; Understudy uses
that as its means, and its idea is where the stand-in is needed and why it has to travel back.

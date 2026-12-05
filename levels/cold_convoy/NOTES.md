# Cold Convoy

**Introduces:** two heavy things and two posts at every crossing. A bridge that stands only under something heavy, and a door at its far end that opens only under something heavy. Earth and the stone have to trade the jobs of floor and key between the first crossing and the last.

Earth + Air, motor challenge off (nothing to time: every bridge stands as long as its weight stays, every door as long as its plate is held, and the lever stays where it is put).

## The intended solution

The map: the start room (left) with a heavy plate **P2** on its floor by the west wall and a two-step climb up to a **loft** over the first pit. In the loft lies **P1**, a heavy plate that holds **door 1**, plus a one-tile drop back down to the mouth of bridge 1 and, at the far end, Air's exit on a shelf four tiles up. Next comes **pit 1**, four deep, bridged by a wide door (**bridge 1**) that exists only while something heavy stands on the plate along its top (the plate also covers the two-tile mouth on the near side and the doorway on the far side). Door 1 stands right at the bridge's far end, with no bank in front of it. Beyond it is the hall, with a lever three steps up that also opens door 1, then a long corridor to **door 2** (held by P2, back in the start room) and Earth's exit.

1. (Air's gem) While bridge 1 is still down, Air drops into pit 1, takes her gem from the floor and climbs out by the step on the near side.
2. Air stands on the far tile of the mouth. Earth pushes the stone onto the near tile: **bridge 1 appears under the stone's weight.**
3. Air walks across and waits at door 1, standing on the bridge.
4. Earth climbs the two steps into the loft (jumping the drop) and stands on P1: door 1 opens and Air walks into the hall. Earth cannot hold P1 and the bridge at once, and the stone can never be pushed up the steps, so **the stone had to be the bridge**.
5. Air climbs the three steps and throws the lever: door 1 now stands open for good.
6. Earth drops through the hole at the end of the loft onto the mouth of bridge 1, on the far side of the stone. He **pushes the stone back home** onto P2 by the west wall: door 2 opens. The bridge is now Earth's own weight whenever he is on it.
7. Earth walks over bridge 1 into the hall. (Earth's gem) Air lifts him onto the hanging ledge from her head, climbs up beside him, and lifts him again onto the step above, where his gem lies. He drops back to the floor.
8. Air's home is back over bridge 1. The stone is busy holding door 2 and Earth has to leave through door 2, so **Earth is the bridge now**: he stands on the doorway end of the plate, Air hops over him and crosses, and climbs to the loft.
9. Air's shelf is four tiles above the loft floor, out of her reach. Earth follows her (over bridge 1 on his own weight, up the steps) and lifts her onto it from his head.
10. Earth goes down the drop to the mouth, back over bridge 1, through door 1 (the lever) and the long corridor, through door 2 (the stone, at home) to his exit.

Recorded solution: 40.3 s, both gems, par 85 s.

## What the moves ask of the hands

Nothing is timed. Two places ask for a full, held jump: Earth's climb into the loft is two two-tile
steps (the second over a one-tile gap — it was two tiles, at the edge of Earth's reach, until the
step at (4,10) was added after the night it was built), and Earth's gem is two jumps from Air's head
with about 8 px to spare. Hold Jump and either is made every time; a short tap falls back and is
tried again.

## Why each player is needed

- **Earth** is one of only two things heavy enough to hold a bridge or a door, and the only one who can move the other (the stone) or stand where the stone cannot go (P1, up the steps). He is also the ladder to Air's shelf.
- **Air** is the light one, and that is her job: nothing she stands on holds anything. She is the only one who can climb the three steps to the lever that frees door 1 for the stone and for Earth, and she is Earth's ladder to his gem. Her crossings are what the two heavy things are arranged around.

## The insight

There are exactly two weights, and every crossing wants both: one as the floor and one as the key. Who takes which post is set by geography, and it is the opposite at the two ends of the level. At the first crossing the key (P1) is up a climb the stone cannot be pushed, so the stone is the floor and Earth the key. At the end the key of the last door (P2) is back in the start room and Earth has to walk out through that door himself, so the stone goes home as the key and Earth becomes the floor for Air's way back. The counter-intuitive step is pushing the stone back off the bridge it was put on, towards the start, once Air is through. That flip is the natural reading of the map at the end rather than a forced step: the order of the last two moves is free (Air can go home over the stone's bridge before the stone goes home, and Earth then fetches it), and both orders are listed below. The first crossing is the one the level forces.

## Likely failures and how players recover

- **Earth walks Air over bridge 1 himself, then runs for P1.** The moment he steps off the plate the bridge is eaten back from its free end and Air drops into pit 1. The pit is four deep with a step on the near side only: she climbs back out to the start, and they put the stone on the bridge. (Shortcut script 1.)
- **The stone is pushed home onto P2 first ("the last door's key, obviously").** Door 2 opens, but now nothing but Earth can hold bridge 1, and Earth has to be up in the loft for door 1. Earth pushes the stone back out onto the mouth: it costs a minute, never the level.
- **Air goes straight to her shelf at the start.** She can't reach it alone. Earth can lift her up there at any time, but then nobody can work the lever, so the level is not finished until she drops back down (the shelf is a plain ledge).
- **Earth comes back from the hall with Air without thinking about the stone.** If the stone is still on bridge 1, that is fine (an equally good order: Air goes home over the stone's bridge, then Earth fetches the stone home and leaves). If it is already home, Earth has to be the bridge. Either way both posts are filled, and there is no wrong state, only a longer walk.
- **Walking onto bridge 1 from the doorway end before it is built.** It grows from its hinge at the near end, a tile every 8 ticks: whoever steps off the doorway early drops into the pit and climbs out at the start. No loss beyond the walk.

## Shortcuts that were closed

All four are scripted in `solution.mjs` and fail in `check`:

- **Earth escorts Air to door 1, then goes to P1.** Air falls into pit 1 (the bridge needs weight the whole time, and door 1 has no bank in front of it).
- **Air jumps pit 1 while Earth holds door 1.** Under the three-tile roof her best running glide is about 5.6 tiles on the level. Jumping from the lip she glides down into the pit and reaches its far wall well below the doorway's sill.
- **Air climbs out of pit 1 at its far end into the open door 1.** The pit is four tiles deep (128 px against her 120 px jump) and the only step is on the near side.
- **Air climbs to her shelf alone.** Four tiles above the loft floor; only from Earth's head.
- Not scripted, but ruled out by construction: the stone cannot be pushed onto P1 (two 2-tile steps), so it can never be the first key. Nothing else heavy exists, Air weighs nothing to a heavy plate, and the lever opens only door 1.

## Kinship with the campaign

The nearest campaign level is **Box Relay** (a single object that has to hold a plate at the right moment), and in this repo **Load Bearing** (`bridge-there-only-under-a-load`), whose bridge is held by any load and whose point is that a holder is stuck until a crate is brought back to relieve them. Here the bridge takes only a heavy load, so Air can never hold it. The puzzle is not relieving a holder but deciding, at each crossing, which of the only two heavy things is the floor and which is the key, and noticing that the answer flips between the first crossing and the last. **Understudy** (`stand-in-carried-back-to-the-doorman`) also sends a stand-in back towards the start to hold the last gate; there the stand-in is fetched from the far end, while here the stone is first spent going forward as a floor and then undone.

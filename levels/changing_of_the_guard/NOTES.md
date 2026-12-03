# Changing of the Guard

**Introduces:** a torch behind every held gate that relieves the post holding it, so at each gate the holder, the ladder and the lighter must be three different players (`torch-relieves-the-post`, coined here).

Fire + Earth + Air. Motor challenge: off. Nothing is timed, every gate stays open as long as it is held, and every lit torch holds its gate for good.

Four rooms in a row, three gates between them, every gate reaching the ceiling. All three posts are in the **first** room: a heavy plate for gate A, a turbine for gate B, a heavy plate for gate C. Behind each gate, five tiles up, hangs a torch wired to the same gate. Fire's head reaches a tile short of a torch from the floor; from a partner's head it reaches it. Over gates A and C runs a one-tile corridor floored with mist, fed by a 0.9 draught: a road only Air can take, dropping into the room past the gate.

## The intended solution

1. Air rides the draught in the first room, walks the mist corridor over gate A (taking its gem) and drops into room 2 under torch A.
2. Earth stands on post A; gate A opens. Fire walks through (gem), jumps onto Air's head and from there into torch A. Gate A is now open for good.
3. Air walks **back** to the first room and stands in the turbine (post B); gate B opens. Earth leaves post A and walks through to room 3, under torch B (taking its gem on the way); Fire follows.
4. Fire jumps onto Earth's head and lights torch B. Gate B is open for good, and Air is free.
5. Earth walks **all the way back** to the first room and stands on post C; gate C opens and Fire goes through into room 4.
6. Air leaves the turbine, crosses to room 3, rides the second draught over gate C and drops into room 4 under torch C.
7. Fire lights torch C from Air's head. Earth leaves post C and walks home; everyone goes to their doors.

The recorded solution takes 30.8 s.

## Why each player is needed

- **Fire** is the only one who lights a torch, and the torches are the only thing that holds a gate when nobody is at its post.
- **Earth** is the only one heavy enough for posts A and C (the heavy plates), and the only ladder in room 3 while Air holds the turbine.
- **Air** is the only one the turbine answers to (post B) and the only one who can get past a shut gate (the draughts and the mist corridors), so it is the only possible ladder in rooms 2 and 4.

The interlock: at every gate the holder, the ladder and the lighter are three different players, and the post decides the holder. Post A is heavy, so Earth holds it and Air must already be on the far side; post B is the turbine, so Air must be back in the first room and Earth must be the ladder in room 3; post C is heavy again, so Earth must walk back from room 3 and Air must fly ahead a second time. Nobody can leave a post until the torch it relieves is lit, so every hand-over is a real cost: whoever holds a gate is stuck in the first room until Fire has gone through and found a head.

## The insight

A torch is a post that never gets tired. You cannot hold a gate from the far side, so you have to send the lighter through and give it a ladder on that side, which means somebody has to be there *before* the gate opens, and only Air can be. Then the posts deal the roles out in turns, and the two ladders have to swap places through the first room twice.

## Likely failures and how players recover

- **Air holds the turbine first, because it is next to the spawn.** Gate B opens onto a room nobody can reach (gate A is shut). Air leaves; nothing is lost.
- **Earth holds post A while Air waits beside it.** Fire goes through and has no head to stand on. Fire walks back out (gate A is still held), Air rides the draught; the cost is the trip.
- **Fire tries the torch from Earth's head in room 2.** Earth can only get to room 2 by leaving post A, which shuts the gate. If Fire is already inside, Earth simply steps back on.
- **Air walks back to the turbine before torch A is lit.** Then there is no ladder in room 2; Air can ride the draught again.
- **After torch B, Air flies over gate C before Earth has gone back to post C.** Fire waits in room 3 under a shut gate C; Earth walks back to the post and the plan carries on unchanged.
- **Everyone heads for room 4 together after torch B.** Gate C stays shut until somebody heavy is in the first room; the only heavy body is Earth, and the walk back is the lesson.

No state can strand anyone for good: the draughts always run, every post can be stood on again, and a lit torch only ever opens.

## Shortcuts that were closed

- **Fire lights a torch from the floor.** The torches hang at row 14 over a floor at row 19: Fire's head reaches 12 px short. Scripted: Earth holds gate A while Fire jumps under torch A forty times; nothing happens.
- **Air holds a heavy post so that Earth can be the ladder.** A heavy plate wants mass 2. Scripted: Air on post A; gate A never opens.
- **Fire crosses by Air's road.** The draughts are 0.9 (no lift for Fire), and the corridors are floored with void mist, which kills Fire. Scripted: Fire stands on Air's head in the draught; Fire is not carried and cannot get past gate A.
- **A stack jumps a gate.** Every gate is a six-tile door reaching the rock ceiling.
- **Climbing back up a drop hole.** The holes into rooms 2 and 4 open in a ceiling five tiles up; nothing reaches them from below except Air on a two-player stack, and that only leads back to the first draught.
- **A crate as a step.** There are no crates.

## Kinship with the campaign

The nearest campaign level is **Relay** (`l60_relay`): there too each player holds something for someone else and then runs. The difference is that Relay's holds are handed straight across; here a hold can only be ended by a third player (the lighter) standing on a fourth thing (a partner's head) on the other side of the gate being held, so every relief needs all three players in three different places, and the places are dealt out by the kind of post. Thermal Stair and Draught in this repo also send Air up a draught; neither has posts relieved from the far side.

What was tried first: nothing; the torch-as-relief idea came first and is new to the vocabulary.

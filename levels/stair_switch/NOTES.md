# Stair Switch: design notes

**Introduces:** doors wired as two-way stair switches, closed into a ring. Every doorway is open exactly while one of its two levers is thrown, so either lever flips it, and every lever is wired to two doorways. Each pull therefore flips two doors, and the number of open doors is always even: the five doors can never all be open at once, and no lever ever opens a door without changing another one somewhere else.

Fire + Water + Air. Motor challenge off: no timer, no window, no gap; the only jumps are hops onto a ladder of three-wide ledges and out of a nook, and a miss costs nothing.

## The map

- **Downstairs, left to right:** room 0 (start), door 0, room 1, door 1, room 2. Room 2 has a ladder at its right end (one-way ledges two rows apart) up to a landing.
- **Upstairs, right to left:** the landing (still room 2), door 2, room 3, door 3, room 4, door 4, room 5 with the three exits.
- **Each door** is two one-tile doors side by side: an ordinary door (open while either lever is on) and an inverted one that needs both levers (shut while both are on). Together they are open while exactly one of the two levers is on: a stair switch.
- **The levers** each sit at the end of a nook under the floor: a one-way hatch, then a one-tile-high tunnel floored with the owner's liquid, so only that element can reach it and nobody can jump into it.

| lever | where | flips |
|---|---|---|
| Fire | room 0 | doors 0 and 4 |
| Fire | room 1 | doors 0 and 1 |
| Water | room 1 | doors 2 and 4 |
| Air | room 2 | doors 1 and 3 |
| Air | room 4 | doors 2 and 3 |

Read as a chain, door 0 - door 1 - door 3 - door 2 - door 4 - door 0 is one closed ring of five, a lever on each link.

## The intended solution

1. **Fire** pulls its room-0 lever: doors 0 and 4 open. (Door 4, far upstairs, is useless for now.)
2. Fire and Water cross into room 1. **Water** pulls her lever: door 2 opens, door 4 shuts again.
3. Air crosses into room 1. **Fire** pulls its room-1 lever: door 1 opens (door 0 shuts behind them). Air goes through into room 2 and down to its lever.
4. **Fire pulls again**, shutting door 1 behind Air (door 0 reopens). This looks like undoing the only progress anybody has made.
5. **Air** pulls its room-2 lever: doors 1 and 3 open together. Now doors 0-3 are open, door 4 shut.
6. Fire and Air go through room 2, up the ladder, through doors 2 and 3 into room 4. **Water stays behind in her nook in room 1.**
7. **Water pulls again**: door 4 opens for Fire, and door 2 shuts behind the others with Water on the wrong side of it. Fire goes home.
8. Water climbs to the landing. **Air**, in room 4, pulls its lever: door 2 opens for Water (door 3 shuts in front of her).
9. Once Water is in room 3, **Air pulls again**: door 2 shuts behind her and door 3 opens. Everybody goes home.

Eight pulls; the recorded solution takes about 37 s (par 100 s). Each player's gem lies in their own nook, beside a lever they have to pull.

## Why each player is needed

- **Fire** owns the only lever anybody can reach at the start, and the room-1 lever that is the one way to open door 1 without Air's lever (which would also flip door 3).
- **Water** owns the only lever downstairs that reaches door 4, the door into the exit room. Door 4's other lever is Fire's in room 0, and pulling that again also shuts door 0.
- **Air** owns both levers on door 3, and the room-4 lever is the only lever upstairs: the only way anybody can open a door for someone left behind once the party is up there.
- `check` confirms that no two of them can finish while the third waits in its exit, and an exhaustive search of the lever-and-room states found no two-player route at all.

## The insight

**Count the open doors: every pull flips two, so the count is always even.** There is never a lever for "the door in front of me" alone. To open the next door something else has to give, so the party cannot walk through together. The way home is paid for by somebody shutting a door behind the others, or on themselves (Fire in step 4, Water in step 7), so that a partner's lever, pulled again from far away, opens two doors at once. Water's lever looks like the useless one (it never opens a door anybody is standing at), and it is the one that opens the exit room.

## Likely failures and how players recover

- **Keeping the party together** (everyone follows through each door as it opens). It ends with everybody upstairs in room 4 facing a shut door 4, whose two levers are both downstairs. Recovery: everyone can walk back (doors 2 and 3 stay open, the ladder can be dropped down), and with Air's room-2 lever and Fire's room-1 lever the downstairs doors can be set again. This is scripted as a shortcut and fails at door 4.
- **Fire going back to room 0 to pull door 4's other lever.** That does open door 4, but it also shuts door 0 with Fire inside room 0, and both of door 0's levers are Fire's: the only way out is to pull the same lever again, which shuts door 4 again. A long walk for nothing, and nothing lost.
- **Air pulling in room 2 while door 1 is still open.** Door 1 shuts with Fire and Water on the wrong side. Air pulls again (reopening it) or Fire pulls its room-1 lever; nothing is lost.
- **Water leaving her nook early.** Then nobody downstairs can open door 4 once the others are upstairs, and somebody walks back down. Again, only time.
- No state is unwinnable: every nook can be climbed out of, the ladder goes both ways, and every lever can be pulled again by its owner. An exhaustive search of every reachable combination of positions and lever states found none from which the exits cannot be reached. Touching another element's liquid kills, which restarts the level.

## Shortcuts that were closed

- **Holding a door up with a body.** A closing door rests on whoever is under it, so Air can stand in door 2 while Water's pull shuts it. But Air fills the gap it holds, and when Air steps out the door drops before Water can reach it. Scripted ("Air holds door 2 up with its body for Water"); Water is stopped at door 2.
- **The party stays together.** Scripted; everybody ends up in room 4 at a shut door 4.
- **Reaching somebody else's lever.** Each lever is three tiles down a one-tile-high tunnel floored with its owner's liquid: nobody else can walk in, nobody can jump in a one-tile tunnel, and Air cannot glide into it.
- **Jumping a door, or boosting off a head.** Every door is the full height of its hall; the two halls are separated by four rows of rock, joined only by the ladder inside room 2.

## Kinship with the campaign

The nearest campaign level by ingredients is **Portcullis** (doors far from their plates, a body under a gate), and the nearest at other player counts are **Linked Rings** and **Pass the Torch**, which also wire switches to more than one door. None of them has a door that two levers flip from either side, and none keeps an invariant: here no pull is ever "open the door", only "flip these two", and the puzzle is working out which doors to give up and when. What the novelty check found closest at three players, **Lock Flight**, counts held plates; Stair Switch counts nothing and holds nothing, every lever stays where it is put.

Invented first, and kept: the idea key `every-lever-flips-two-doors` is new to the vocabulary.

# Mud Barge

**Introduces:** a stone on Earth's mud is a barge. Earth is the only one who may stand in mud and the only one who can push a stone, so mud is the one liquid where a floating stone moves at all, and it moves only away from its bargee: it has to be left as Fire's ladder while Earth holds the gate, carry Fire again, and at last be parked on its berth from the far side.

Two players (Fire + Earth), mind (no timing, no precision). Solution 24.7 s, par 50 s.

## The intended solution

1. Fire jumps up onto the quay and drops onto the stone, which lies on the mud under it. Earth walks down the slope into the canal behind it and pushes the stone, with Fire on it, east to the mouth of the tunnel.
2. Earth walks back west, up onto the bank, and stands on the **dais**. Only while he stands there is the **gate** at the walkway's end open, and the walkway has no room west of the gate: Fire has to jump from the stone straight through it. He does, and walks east along the walkway (the gem hangs over it).
3. Earth comes back to the canal and pushes the empty stone east through the one-tile tunnel (over the **berth**, whose door flickers open and shut) and out into canal B, under the one-way drop at the end of the walkway. Fire drops onto it, and Earth ferries him to the east end of canal B. Fire jumps ashore and lights the **torch**: half of Earth's home door.
4. Earth is now on the west side of the stone, and the berth is behind him to the west. He hops over the stone in the open canal (his gem hangs over canal B) and pushes it west into the tunnel until it lies on the berth: the other half of his home door. He is east of it, on the side of his home.
5. Earth wades east, climbs onto the east bank, hops over Fire (who waits in his door) and over the sludge under the open home door, and steps in.

## Why each player is needed

- **Earth** is the only one who can stand in mud, the only one who can push the stone, and the only one heavy enough for the dais. The stone never moves without him.
- **Fire** is the only one who can light the torch that is half of Earth's home door. He is the passenger the barge is for: the mud kills him, so the stone is his only way across both canals, and his only way up onto the walkway is to jump from it.
- Earth's home door wants the torch and the berth together (`required: 2`), so Earth can never be the weight on the berth himself: he has to walk through the door it opens. Only the stone can be. And he cannot be Fire's ladder at the tunnel mouth, because he has to be on the dais at that moment, at the other end of the canal.

## The insight

The stone can only be pushed away from Earth, so where it goes next depends on which side of it he is standing, and in the tunnel he can never change sides. Two consequences make the level:

- At the tunnel mouth the stone must be **left behind** as the ladder: the obvious ladder is Earth's own head, but Earth has to be away on the dais when the gate opens.
- The berth lies in the tunnel, the only way east. A stone pushed onto it from the west (the side you arrive from, and the obvious one) corks Earth in behind it, cut off from his home. It has to go **past** the berth into canal B and be pushed back onto it from the east.

## Likely failures and how players recover

`recovery.mjs` plays three of these and wins each without a death.

- **Earth pushes the empty stone off before Fire has boarded** (or into the tunnel before Fire is up). At the tunnel mouth Earth cannot get round it (the tunnel's roof stops him landing beyond it), so he takes it round: through the tunnel, over it in canal B, back west to the quay, over it again, and Fire boards. Recovery case 1.
- **Earth parks the stone on the berth from the west.** The home door is ready, and Earth is on the wrong side of the stone in a one-tile tunnel. He pushes it on into canal B, hops over it and parks it from the east. Recovery case 2.
- **Earth shoves the stone into the east end of canal B** (or the west end of canal A). Each end is a short slope: the rolling stone climbs it, rolls back about two tiles when he lets go, and he hops over it. No canal end can jam the stone where Earth cannot get behind it. Recovery case 3.
- **Earth carries Fire to the tunnel mouth on his head.** Nobody is on the dais, the gate is shut. They go back for the stone.
- **Earth leaves the dais before Fire has jumped.** The gate shuts again; he goes back.
- **Fire drops through the one-way drop when the stone is not under it, or Earth pushes Fire into the tunnel on the stone** (the roof takes Fire off the back, into the mud). These kill, and restart the level; both are early (the first at about 12 s), and both are in plain view: the drop is over open mud and the tunnel is visibly one tile high.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports why it fails.

- **Fire rides through the tunnel on the stone**: the tunnel is one tile high; Fire is scraped off and dies.
- **Earth's head as the ladder**: with Earth at the tunnel mouth nobody holds the dais, so the gate stays shut and Fire cannot land on the walkway.
- **Park the stone on the berth from the west and walk home**: the only way east is through the tunnel behind the stone; walking on shoves it off the berth and the home door shuts before he gets there.
- **Earth stands on the berth himself while Fire holds the home door up on his head**: there is a tile of sludge under the door, so the holder can only stand at its edge, and nobody gets past him.
- **Gate held open (`?` note).** Fire can stop in the gateway after passing and hold the gate on his head, and Earth could climb from the stone and follow. It skips nothing: Earth on the walkway still has to bring the stone round to the berth from the east, which needs the same trip through the tunnel and the same turn in canal B. Holding it only means a longer walk.
- **Fire on Earth's head through the mud** works anywhere the stone does except where it matters: not through the tunnel (one tile high), and not up to the walkway's drop (too high to jump from his head). In canal B Earth may carry Fire ashore on his head instead of the stone; the stone still has to come round to the berth from the east.
- The stone cannot climb onto either bank (each is a step above the slope's top), so it can never be pushed onto the dais.

## Length

The solution is 24.7 s, under the 30 s mark. The further phase tried was Fire's return: his door on the west bank beside the dais, so that after lighting the torch he had to be ferried back, which needs the stone moored at the tunnel mouth again (from the east, which corks Earth in the tunnel mouth, so it has to be overshot and brought back) and Earth on the dais again. Worked through on paper it doubled the length, but every step of it was a step already taken (the ladder, the dais, the turn in canal B) done a second time in the other direction, with no new decision in it, so it was padding by item 8 of the review checklist and was not built.

## Kinship with the campaign

The nearest campaign level is **Ferry** (`l67_ferry`, three players), where Fire rides a rolling boulder that Earth starts down a slope through a sludge tunnel. There the stone is pushed once and gravity does the rest; here Earth wades behind it the whole way, it can go either way and stops wherever he stops, and the puzzle is which side of it he is on. At two players the nearest is **Stepping Stone** (`l68_stepping_stone`), where a boulder pushed into a lake becomes a floor; here the stone is the floor that moves. Neither has a stone that is a boat, a ladder and a key at once.

The novelty check passes as *invented* (`barge-moves-only-in-mud` is new to the vocabulary). The turn in canal B is the move `holder-corks-the-other-road` describes (a key that corks its pusher behind it in the only passage, so it goes through and comes back), an idea no two-player level here had used. The check's warning that the core tag resembles Linked Rings's is a shared word ("only", "moves"), not a shared idea: that level is a lever sequence.

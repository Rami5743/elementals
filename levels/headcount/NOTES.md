# Headcount

**Introduces:** gates that count only the keys in the two rooms beside them, for a party that has to carry its own count from room to room, where every element holds a different kind of key and the last gate is kept by the one key nobody has to stand on.

Fire + Water + Earth + Air. Motor challenge off: there is no timer anywhere. Every gate stays as it is until somebody steps on or off a key, and the only jumps are one-tile hops over the pit under each doorway.

## The machine

- **Four rooms in a row**, joined by three gates. The signs give their numbers: **exactly one, exactly two, exactly one**.
- **Each gate is two doors in one doorway**, wired to the same keys. One opens at k keys; the other is inverted and shuts at k + 1. So the gate is open for exactly k keys, and one more key shuts it again.
- **Each gate counts only the keys in the two rooms beside it.** A key in a middle room counts for the gate in front of it and the gate behind it at once.
- **The keys**, one kind per element, plus two light plates:
  - room 0: **Water's seat**, a plate in a cellar under a grating, over a tile of her own water. Only Water can sit there.
  - room 1: **Air's turbine** (only while she touches it) and **plate 1** (anyone).
  - room 2: **Earth's heavy plate** (nothing else in the level is heavy) and **plate 2** (anyone).
  - room 3, with the four doors home: **Fire's torch**, hung a body high. A jump lights it, and it never goes out.
- **A pit one tile deep under every doorway**, so nobody can stand under a gate. Whoever steps in drops below the door's bottom edge. The gate shuts over them to the floor, and they climb out to either side once it opens.

## The intended solution

The counts in brackets are gate 1 / gate 2 / gate 3.

1. **Water sits in her cellar** (1/0/0): gate 1 opens. **Fire goes through** and stands on plate 1 (2/1/0). Gate 1 shuts.
2. **Water stands up** (1/1/0): gate 1 opens again. Water, Earth and Air come through into room 1. Water goes on to the second gate.
3. **Air takes the turbine** (2/2/0): gate 2 opens. Water goes through into room 2.
4. **Fire steps off plate 1** (1/1/0), and **Water steps onto plate 2** (1/2/1). Gates 2 and 3 are both open. Fire goes through both into room 3 and **lights the torch** (1/2/2).
5. **Earth goes through gate 2** (Air's turbine and Water's plate 2 make two) and stands on **the heavy plate** (1/3/3). Gate 2 shuts.
6. **Air steps off the turbine** (0/2/3): gate 2 opens again, for the turbine she gave up. Air comes through into room 2.
7. **Water and Earth step off** plate 2 and the heavy plate (0/0/1). Now only the torch is counting at gate 3. It stays open for everybody, and they all go home.

The recorded solution takes 27.2 s; par is 55 s.

**Length.** The level ends under 30 seconds. I tried a further phase: a fifth room and a fourth gate. The solver found five-room layouts needing 29 steps against these 23, with every key still necessary. But the six extra steps were the same shuffle again: four more crossings and two more steps on and off plates, with no new idea. That is length, not a new phase, so the level stays at four rooms. Every phase that is left is puzzle.

## Why each player is needed

- **Water** is the only one who can sit in the cellar. Her seat is the only key in room 0, so without her gate 1 never opens.
- **Fire** is the only one who can light the torch, the only key in room 3. At the end, the last ones through gate 3 need exactly one key at that gate, and they also need to be standing in their own doors, not on plates. Only the torch counts with nobody on it. Without it, somebody always has to stay behind on plate 2 or the heavy plate.
- **Earth** is the only one who holds the heavy plate. Air's leaving the turbine is what opens gate 2 for her, and that needs two keys still held on its far side: Water's plate 2 and Earth's heavy plate.
- **Air** is the only one who works the turbine, the second key at gate 2 while Water and then Fire go through. Plate 1 is busy: Fire has to give it up to stop gate 2 counting three.
- The solver confirms it: with any one of the four keys taken away, the level cannot be finished.

## The insight

**One key too many shuts a gate as surely as one too few.** So the party moves by letting go. Water opens the first gate by sitting down and opens it again by standing up. Fire walks on by stepping off his plate. Air opens gate 2 for herself only by giving up the turbine that was opening it. And in the end everyone steps off together, so that the last gate counts only the torch.

The second thing to see: **a key in a middle room counts for two gates.** Fire on plate 1 shuts gate 1 behind the others and half-opens gate 2 in front of them at the same moment. Nobody can fix one gate without changing the other.

The order is not on the map. Fire has to be the first into room 3, ahead of everyone he is helping, because the torch must be lit before the last two let go. And Air, whose key the second gate needs first, has to be the last one out of room 1.

## Likely failures and how players recover

- **Everybody grabs a key.** Water sits, Fire takes plate 1, Air takes the turbine: gate 1 reads three, and Water, Earth and anyone else still in room 0 are shut in. *Recovery:* step off. Every gate reopens as soon as the keys read its number again. (recovery.mjs case 1: Air takes the turbine before the others are through, steps off, and steps back on.)
- **Water stands up too soon**, before anyone holds a key in room 1: gate 1 reads nothing and shuts. *Recovery:* sit down again, or wait for somebody to stand on plate 1 (recovery.mjs case 2).
- **Water leaves plate 2 as soon as the torch is lit**, before Earth is through gate 2: gate 2 reads one. *Recovery:* step back on (recovery.mjs case 3).
- **Earth takes the heavy plate and Air stays on the turbine**: gate 2 reads three, and Air is shut in room 1. The step that fixes it is Air letting go of her own key, which is the twist.
- **Fire walks home without lighting the torch.** The last two find gate 3 needs one of them to stay on a key. *Recovery:* Fire walks back from his door and jumps into the torch. It costs a few seconds.
- **Somebody drops into a pit** under a shut gate. *Recovery:* they wait in the pit. When the gate opens they climb out to either side, the same as crossing normally. The scripted solution's crossing helper does exactly this when a walker slips in.
- **Nothing can be used up.** The torch only ever adds a key, and every gate it counts wants at least one, so a torch lit early never shuts anything for good. The abstract model of the level (2,918 states of rooms and keys) has no state from which the doors cannot be reached.
- **The one way to die** is pressing Down on Water's grating as anyone but Water: the cellar holds her water. It is in the start room and needs a deliberate press, and nobody needs room 0 after the first crossing.

## Shortcuts that were closed

- **Holding a gate on a head** (`check` lists every gate as a ? note). Every doorway stands over a pit one tile deep. A body at the lip slides into the pit, below the door's bottom edge, so the gate shuts all the way to the floor and nobody can follow. Shortcut script: *Fire holds gate 1 on his head at the pit and the others file through*. It fails with Fire in the pit and the other three stuck at column 7.
- **Leaving the torch unlit.** The two keys in room 2 also count at gate 3, and the last two crossers cannot both step off and still have a key at gate 3. Shortcut script: *Nobody lights the torch*. It fails with Water waiting at gate 3 for ever.
- **Head-stacking over a gate, or Air flying over one:** every doorway reaches the ceiling, and the wall above each is rock to the top of the map.
- **Two plates under one body:** keys stand at least four tiles apart, so nobody presses two at once. Two bodies on one plate count once, which changes nothing.
- **Standing in for a key:** each special key answers to one element only (the cellar to Water, the turbine to Air, the heavy plate to Earth, as there is no boulder or crate, and the torch to Fire). The light plates are the only keys anybody holds.

## Kinship with the campaign

The nearest campaign level is **Quorum** (`l54_quorum`): gates that open for the right number and shut for too many, each player holding a plate down a private lane. *Last Word* ends with an exact-two gate of the same kind.

Here the counting is local. Each gate counts only the two rooms beside it, and the keys stand in the rooms the party walks through. So the party carries its count with it from room to room, the way a canal lock carries a boat. One body in a middle room is a key for the gate ahead and the gate behind at once. In Quorum the plates stay at the ends of the lanes, and the party works one fixed set of gates from there.

The keys are four different kinds, so the question is not only how many but who: the element locks cut the number of shortest solutions about forty-fold (5.4 million orderings of moves against 228 million with generic keys). And the finish rests on a key nobody stands on, which is why the torch-bearer has to go ahead of everyone he is helping.

The novelty check passes as **new here**. I first tried to make the torch a trap, a permanent key that lit too early would over-count a middle gate. The solver showed that it never can: in an exact-count gate a permanent key can only ever replace a body, never block one. So the torch became the key that lets everyone go home instead.

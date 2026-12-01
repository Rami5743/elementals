# Doormat

**Introduces:** a door wired inverted to the mat in front of it, so whoever walks up to it shuts it, while from the far side it lets you walk straight out. The same mat opens the gate to the exits at the other end of the hall.

One hall, one floor, four tiles of headroom. In the middle, a door with a mat (one plate, eight tiles wide) paving its left side only. The mat shuts the door while anything stands on it, and opens the gate in front of the exit bay at the far right. Over the mat blows a wind (strength 2, lifting Fire, Water, Air, and Air with Earth on her head, but not Earth alone) that needs two of three keys at once: the **anvil** (a heavy plate at the far left, so Earth), the **bell** (a plate over a tile of water at the far left, so only Water can stand on it) and the **torch** (right of the door; Fire, and it stays lit).

Fire starts on the left. Water, Earth and Air start shut in the exit bay behind the gate. Fire's, Earth's and Air's exits are in the bay; Water's is at the far left.

## The intended solution

1. **Fire opens the bay.** Fire walks onto the mat: the door in front of him shuts, and the gate at the far end opens. Water, Earth and Air walk out into the right half of the hall. Fire steps back off the mat: the gate shuts behind them and the door opens.
2. **Water and Earth walk the wrong way.** From the bare side the door lets anybody through, so Water and Earth walk all the way back to the start, through the door and over the mat (which shuts the door behind each of them, harmlessly). Water stands on the bell, Earth on the anvil. The wind starts.
3. **Fire flies.** Fire walks into the wind on the mat. He is lifted off it at once (so the door opens again), steers right through the doorway and comes down past the door. He lights the torch on the way.
4. **Earth lets go.** With the torch lit, the bell and the torch keep the wind up without the anvil. Air walks back through the door (from the bare side again; the wind lifts her over the mat) to Earth. Earth climbs onto Air's head, and Air carries her up the wind, through the doorway and down on the right.
5. **Water is the doorkeeper.** Water leaves the bell (the wind dies) and walks onto the mat. The door shuts in front of her, and the gate to the bay opens. Fire, Earth and Air walk into their exits. Water steps off the mat and walks home to the far left, and the gate shuts behind the others.

About 30 s for the scripted run. Par is 120 s.

## Why each player is needed

- **Earth** is the only heavy thing in the level, and the anvil is one of the only two keys the wind can have before the torch is lit. Without her on it, Fire can never fly. She is also the one who has to be carried.
- **Water** is the only one who can stand on the bell (it lies over water). The wind needs the bell in both flights: with the anvil for Fire's, with the torch for Earth's, since Earth is the passenger then and cannot also be on the anvil. At the end she is the only one who can hold the gate open: whoever does so stands on the mat, on the wrong side of the shut door, and only Water's exit is on that side.
- **Fire** lights the torch. Without it, Earth can never leave the anvil while the wind blows, so she can never be carried.
- **Air** is the only one who can lift Earth (no wind lifts Earth on her own, and nobody else can carry her up one).

`check` confirms each: the level can't be finished while any one of them waits at their exit.

## The insight

The door is not a door you open; it is a door you must not come near. You can walk out through it but never in, so everything that has to reach the right side must go over the mat without touching it, which means in the wind. And the mat is also the key to the bay: the last thing anyone does is stand where the door is shut in their face. The person who opens the gate for the others is the one left outside it, so it has to be the one whose home is on that side.

The counter-intuitive steps: Earth starts next to her exit and has to walk all the way to the far end of the level, only to be carried back. Air has to walk back the way the others came. And the torch, which looks like a reward on the far side, is what lets Earth off her post.

## Likely failures and how players recover

- **Walking up to the door from the left.** It shuts. Step back off the mat and it opens; it is still out of reach. Nothing is lost.
- **Fire opens the bay and walks on.** He can't: he is standing on the mat that holds the gate open, and the door in front of him is shut. Step off.
- **Earth (or the others) walks straight to her exit.** It is in the bay, and the gate is shut. Nothing is lost; somebody has to stand on the mat.
- **Earth leaves the anvil before the torch is lit.** The wind stops. If somebody was flying, they come down on the mat and the door shuts. Walk back off the mat to the left and try again. The wind comes back as soon as two keys are held.
- **Water leaves the bell too early.** Same: the wind dies, whoever was in it lands on the mat, and they walk off it and try again.
- **Somebody else holds the gate at the end** (Fire, Earth or Air on the mat). The others get home, but the keeper is left on the mat side of the door, and the gate shuts as soon as they step off. Recovery: Water stands on the bell (with the torch lit, that is the wind), the stranded one flies over (Earth needs Air to come back for her, and the bay opens for Air as soon as anybody stands on the mat), and then Water takes the mat. Because the door lets anyone walk from the right to the left, nobody is ever stuck on the right side, and the left side always has a way back to the wind: the bell and the torch never stop working.
- **Air holds the gate and glides home** (she can glide eight tiles alone). She lands beside the gate after it has already shut. Same recovery.
- Nothing in the level can be used up: the torch only turns on, the plates and doors come back, and there are no liquids anybody but Water can fall into (the one water tile under the bell is a single tile in the corner, off every route).

`check` warns that the door "stays open only 0.7 s" when Earth goes through it. That isn't a window anybody has to make: Earth walks through from the bare side, and it shuts behind her as she steps onto the mat. That is the point of the door.

## Shortcuts that were closed

- **Walking over the mat.** The door shuts the moment anyone is on it. *Shortcut script: Earth walks back over the mat to the door; she ends pressed against the shut door.*
- **Jumping over the mat.** The mat is eight tiles wide plus the doorway. Fire and Water clear three, Earth two.
- **Air gliding a passenger across with the wind off.** Air alone glides ten tiles, but with somebody on her head she comes down on the mat and shuts the door. *Shortcut scripts: Air glides Earth over the mat with the wind off; Air glides Fire over the mat, so nobody needs the anvil. Both land on the mat against the shut door.*
- **A stack on the mat.** Whoever is at the bottom is standing on the mat.
- **Holding the anvil from Air's head.** A heavy plate reads the heaviest single body touching it, and a rider on a head doesn't touch it. Only Earth on her own feet presses it.
- **Earth's exit from the left.** Every exit but Water's is in the bay, and the bay is reached only through the gate, which only the mat opens.
- **The gate held by a body.** Pointless: whoever is under it is still on the right.

## Kinship with the campaign

The nearest campaign level is **Last Word** (`l55_last_word`): a gale everyone but Earth rides alone, Earth riding on someone's head, and a gate that counts. **Grand Works** also has "Air can carry Earth" up a thermal. Here the wind is not the puzzle but the only way round it. The idea is the door: one plate, wired inverted, turns a lock into a one-way door, and the same plate wired forwards turns standing at it into a key for the far end. The campaign has gates held from the far side and plates that open far doors, but none that shuts the door you are standing at, and none where the one holding the last gate has to live on the wrong side of it.

What I tried to invent first: a seesaw *propped* from below, with a body under a raised pan holding it up against any load. The pan thickness leaves a 22 px lip at every prop height, and its puzzle came out as a counterweight in disguise. So it became the doormat.

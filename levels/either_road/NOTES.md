# Either Road: design notes

**Introduces:** a cork. The plate that opens the gate lies in the one-tile crawlway, and the crawlway is the only other road between the two halves, so whatever holds the gate open blocks the crawlway. There is never more than one way through, and the last one through the gate needs a stand-in.

Fire + Water + Earth. Motor challenge off: no gap, no timer, nothing that closes on a countdown. Every climb is a two-tile step, and the plate holds the gate for exactly as long as something stands on it.

## The map

- **The platform** (west, row 14) where everyone starts, with the **road** two tiles above it: a three-high corridor along row 12 to the exits, cut by the **gate** at x 18 (floor to roof).
- **The slope well** under the road at x 10–13: three tiles of slope falling east from the platform's foot to a flat tile at the **crawlway**'s west mouth.
- **The crawlway**: one tile high, x 14–21, along row 17. Nobody can jump in it or pass anybody in it. A five-tile **plate** lies in its floor at x 15–19 and opens the gate.
- **The far room** (x 22–37, below the road), reached only by the crawlway or by dropping through the **hole** at x 30–31 in the road's floor. It is six tiles deep, so nobody climbs out of it by the hole. Its east end rises in a short slope.
- **The stone** (a rolling boulder) sits in a one-tile **nook** at the east end of the road, behind a **firewall**, with the hole just beyond it.
- Exits on the road between the gate and the firewall: Earth x 20, Fire x 22, Water x 24.
- Gems: Water's in the nook by the firewall, Fire's on the far room's slope, Earth's at the top of that slope.

## The intended solution

1. **Fire walks down into the crawlway and stands on the plate.** The gate opens.
2. Water and Earth climb to the road and go through the gate. Water puts out the firewall, takes its gem and goes home. Earth waits by the exits.
3. **Fire leaves the plate** (the gate shuts behind the others) and walks on east through the crawlway into the far room for its gem. Then **Fire must come straight back out of the crawlway** and up onto the platform.
4. Earth goes into the nook and **pushes the stone east into the hole**, then drops in after it.
5. Earth walks round the stone to the far room's east end (gem) and **pushes the stone west**: through the crawlway, **over the plate and out past it** (the gate opens and shuts again as it passes), and **up the slope** against the platform.
6. **Earth jumps up onto the platform over the stone.** Released, the stone rolls back down the slope, into the crawlway, and comes to rest on the plate. The gate opens for good.
7. Earth and Fire climb to the road, go through the gate and go home.

About 32 seconds when scripted, and a few minutes for people working it out. Par is 80 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, so only Earth can make the stand-in.
- **Water** is the only one who can put out the firewall in front of the stone. The firewall is beyond the gate, so Water needs somebody to hold the gate for it.
- **Fire** is the first cork. Earth has to get beyond the gate to reach the stone, and Water has to get beyond it to reach the firewall, so neither of them can be the one holding the plate. With only Water and Earth, Earth can hold the gate for Water, but then nobody is left to hold it for Earth. Water cannot come back for Earth either: the only way back from beyond the gate is down the hole and through the crawlway, and the hole is behind the stone in a nook one tile high.

## The insight

The stand-in has to be loaded from the near side. The obvious move, pushing the stone through the crawlway straight onto the plate, opens the gate with Earth behind the stone in the dead-end far room: the stone that holds the gate also corks the only other road. So Earth pushes the stone the wrong way, out past the plate and up the slope, and lets go of it. The stone rolls back onto the plate by itself, and Earth is already on the right side of it.

The second thing to see is that the crawlway is a road only while nobody is using it as a key. Fire's trip to its gem in the far room has to be over before the stone comes through.

## Likely failures and how players recover

- **Earth pushes the stone onto the plate from the far room** (the plausible wrong plan). The gate opens, but Earth is stuck behind the stone. Recovery: Earth keeps pushing, out past the plate and up the slope, which is the intended move anyway. Only time is lost.
- **Fire is still in the far room when the stone comes through.** Fire is corked in behind it. Recovery: once the stone rolls back onto the plate Fire is still stuck, so Earth pushes the stone on east out of the crawlway into the far room, Fire comes out, and Earth goes round by the crawlway, hops over the stone in the far room (five tiles of headroom) and pushes it back through.
- **Fire leaves the plate before Earth is through the gate.** The gate shuts on Earth's side. Fire walks back onto the plate.
- **Water drops through the hole.** That is impossible until the stone has gone, and afterwards Water lands in the far room and walks back through the crawlway. Recovery: somebody holds the gate again.
- **The stone stops off the plate**, in the crawlway or on the flat. Earth can push it in either direction from either end, and there is room to hop over it in the far room and in the slope well. No wall traps it. At the west end the slope sends it back down, and at the east end the far room's slope rolls it back off the wall.
- **Fire holds the gate to the end.** Then Fire cannot come home, because leaving the plate shuts the gate. Somebody has to fetch the stone.

## Shortcuts that were closed

- **Jumping the gate**: it runs floor to roof of the three-high road.
- **Climbing out of the far room by the hole**: the room is six tiles deep. Even a stack on the stone does not reach the road, and Earth can never get up. Scripted: *Earth pushes the stone onto the plate from the far room* tries to leave by the hole and fails.
- **Holding the plate with a player to the end**: whoever holds it cannot come home. Scripted: *nobody fetches the stone*, where Fire holds the gate and then walks home into the shut gate.
- **Earth reaching the stone's far side on the road** to push it back west through the gate: the nook is one tile high, so Earth cannot hop it, and the only push is east, into the hole.

## Kinship with the campaign

Nearest is the campaign's boulder-on-a-plate levels (Ferry, Hoist), where the stone is the weight that holds something open. There the stone only has to be brought to the plate. Here the plate is in the stone's own road, so how the stone arrives matters as much as whether it does: the stone has to be taken past the plate and let go so that it comes back to it. Among this repo's 3-player levels, Chockstone and Headlong also turn on where a stone stops. Neither puts the key in the only other road, so neither makes the holder and the cork the same thing.

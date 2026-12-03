# Load-Bearing

**Introduces:** a bridge that is there only while something rests on it. It builds itself under whoever leaps out over the pit from the west, and is never there for someone stepping off its east lip.

Fire + Water, motor challenge **off**: no gap wider than a standing hop, no timed switch, and every door the party uses stays open for as long as its load stays put.

## The machine

- Each pit (A at x8-12, B at x28-32) is spanned by a five-tile wide door at floor level, wired **inverted** to three plates that fill the air above the pit (rows 9-11). So the bridge is shut (a floor) exactly while something stands on it or is in the air over it, and opens (vanishes) the moment the last body or crate leaves.
- A wide door grows from its west hinge at 4 px a tick. Leap out over a pit from its **west** lip (or walk off it, or push a crate off it) and the bridge has grown under you before you get to the floor line. Step off its **east** lip and the far end of the bridge is 32 ticks away: you drop through to the lower hall, unhurt. From the west a pit is a bridge; from the east it is a shaft down.
- The load over pit A is also wired to three doors: a one-tile sill at A's east lip, the gate (x18) to the room with the crate, and the exit gate (x3) in the lower hall, in front of both exits.
- Pit B's load drives nothing but its own bridge. The east bank is a step higher than the bridges, with a higher roof.
- An updraft (2.7) fills the shaft at x6 between the lower hall and the start. You jump into it from the lower hall and it blows you up through a one-way tile into the start area. Pressing Down on that tile from above gets you nowhere: the gale blows you straight back up.

## The intended solution

1. **Water leaps out over pit A** from its west lip. The bridge builds under her, and while she stands on it the sill, the gate and the exit gate are all open.
2. Fire hops over Water onto the bridge, jumps for **his gem** (it hangs over the bridge), and walks east through the sill and the gate.
3. Water **cannot follow**: the moment she steps off, the bridge vanishes and all three doors shut, the gate in her face. She is the floor.
4. Fire goes round **behind the crate** and pushes it **west**, back the way he came, through the gate and the sill and onto bridge A beside Water.
5. Now the crate holds bridge A and every door wired to it. Water hops over the crate and walks east. Both are free.
6. They cross **pit B one at a time**: each leaps out from the west lip, the bridge builds under them, and they hop up the step onto the east bank. Behind the last one the bridge vanishes.
7. From the east bank each steps back **west** off the lip, into the empty pit. A bridge that grows from the west cannot catch them, and they fall to the lower hall.
8. Water fetches **her gem** from the lower hall's far east corner. Both walk west under everything to the exit gate, which the crate on bridge A has been holding open all this time.

Recorded solution: 34.4 s. Par is 100 s.

## Why each player is needed

- Somebody has to be the first load on bridge A, and a load that stays there behind the gate cannot also be the one who goes through it. The crate is the only stand-in, and it starts beyond the gate. So one player holds while the other fetches (either way round: Fire and Water are interchangeable here, which is why the level ships only this one group).
- The holder is freed only by the crate, and only the partner can bring it. Neither player can reach the exits alone. `check`'s co-op test confirms this for both of them.

## The insight

The crate does not go forward. Every room points east and the crate sits by the second pit, but it is worth nothing there. It has to go back to the first bridge, because that bridge is the key to everything: the gate, and the exit gate the party will not see until the very end. The second turn is the way down. With the crate on bridge A, pit A is sealed for good, and the only way down is to cross pit B and then step back off it the "wrong" way. That is the very move a player has learned to avoid while crossing.

## Likely failures and how players recover

- **Water follows Fire off bridge A.** The bridge and all its doors shut. Whoever is between the sill and the gate is stuck there, but can always jump west into the empty pit (a body coming from the east is never caught), drop to the lower hall, jump into the updraft and come back up at the start. Whoever is still on the start side just leaps out again. Cost: a minute.
- **Fire pushes the crate forward onto bridge B.** The crate holds bridge B (a crate pushed off a west lip is caught like a player), but Water is still pinned on A. Fire walks onto B from the west, pushes the crate back off it to the west, and carries on as intended.
- **Someone drops through pit B before the crate is on bridge A.** The exit gate is shut. Jump into the updraft at x6, come up at the start, and carry on.
- **The crate goes over the edge.** It cannot happen in ordinary play. A crate can only reach pit A through the sill door, which is open only while the bridge is there. It cannot be pushed up the step onto the east bank, so it never reaches B's east lip. And the updraft's hole is capped with a one-way tile that a crate rests on. The one contrived exception: if the sill closes onto a crate standing in its doorway, it rests on it and stays half-open, and pushing the crate west from there drops it into the empty pit. That needs somebody to let go of the bridge exactly while the crate is in the doorway.

## Shortcuts that were closed

All of these are scripted in `shortcuts` in `solution.mjs`, and `check` proves each one fails:

- **Fire builds the first bridge himself and runs for the gate.** The gate is five tiles from the bridge and shuts in 24 ticks. He is stopped at x17.66, and has to drop back through the pit.
- **Water follows Fire off the first bridge.** Same: she is stopped at the gate.
- **Both go down the updraft hole at the start once the crate holds the bridge** (skipping pit B). Standing on the cap and pressing Down for 300 ticks never gets anyone below it: the gale blows them back. (This shortcut was real while the shaft was an ordinary one-way stair, and is why the stair became an updraft.)
- **Both walk off the west lip of pit B instead of crossing it.** The bridge builds under a walker too. She ends up standing on it against the step.
- Not scripted, checked by geometry: nobody in the lower hall reaches a plate or a bridge by jumping, even from a partner's head (the bridges are 6 tiles above that floor, the plates 7-9). The gate and the exit gate reach the rock above them. The sill is a wide door, a crate-stopper only, and players hop it freely.

## Kinship with the campaign

The nearest campaign levels are the "hold the plate while your partner goes" kind, such as Portcullis. There, the holder stands on a switch beside the way. Here, the holder **is** the way: the plate and the floor are the same thing, so the holder is stranded on the very bridge the partner crosses, and the relief has to arrive on that bridge. Nothing in the campaign has a floor that exists only under its load, or a pit that is a bridge from one side and a shaft from the other. Most of the level, the drop to the exits in particular, comes out of that one-sided growth.

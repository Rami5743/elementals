# Hillside Hoist

**Introduces:** one rolling stone as the counterweight at *both* ends of a rope. It reaches the rope
only by rolling down a hill onto whichever pan is raised under that hill's chute. Dropped on pan A, it
lifts Fire on pan B. Hauled round to the hill over pan B, its second fall lifts Earth on pan A, the
pan he has just emptied.

Fire + Water + Earth, motor challenge off. Nothing is timed: every door is held by a weight or a
lever, the pool stays frozen for 100 s after Water steps off her pad (she can refreeze it from her
room at any time), and the rope waits for as long as anybody likes.

## The map

- **The hall** (rows 13-15, floor row 16), west. Water and Earth start here. At its east end sits the
  hoist's **seat**: the cell under pan A's lowest stop, a tile of **mud** with a heavy plate over it.
  Beyond it is a three-tile **pool** under a one-tile roof, then the **hill plate** (heavy), then a
  **ramp** up to a shelf.
- **Water's sluice** (west end, a tile up): a two-tile door wired to the seat's plate, water
  underfoot, then her room with her **freeze pad** and her door. The hall's floor rises into the wall
  just before it, so a stone can never be pushed in.
- **Hill A** (top middle, sealed): the stone starts against **door A** (Earth's hill plate + a light
  plate on pan B at its lowest stop, both needed). Its chute ends on **pan A** raised, with Earth's
  room one hop up from there.
- **Hill B**: the shelf at the top of the ramp, a short slope, **door B** (the seat's plate + Fire's
  lever, both needed), and a chute over one tile of sludge, under a one-tile roof, onto **pan B** raised.
- **Fire's tunnel** (bottom right): Fire starts here. A three-tile drop puts him on pan B's lowest
  stop, and there is no climbing back. From pan B's top he jumps the stone's wall into his room.
- **The rope**: pan A (one wide, top at row 9, bottom row 16) against pan B (one wide, bottom at
  row 20, top row 13), range 7, no weights of its own: equal sides stay put.

## The intended solution

1. **Earth sits in the seat.** The mud under the raised pan is his own liquid, and his weight on the
   seat's plate opens Water's sluice.
2. **Water goes home and freezes the pool** from her pad. (Fire meanwhile drops onto pan B.)
3. Earth crosses the ice under the low roof and stands on the **hill plate**. With Fire on pan B,
   door A opens and **the stone rolls down onto pan A**: 3 against 1, pan A sinks into the seat and
   Fire rides pan B up. He jumps into his room.
4. Earth heads back west, but the stone sits on the sunk pan in the mouth of the low passage, and
   there is no room to hop it. So **he shoves it the wrong way first**, off the pan and into the
   hall, hops over it where the roof is high, and gets behind it.
5. **The haul.** Earth pushes the stone back over the empty pan and the ice, up the ramp and over
   the shelf edge, where it rolls into door B and rests there.
6. Earth walks back down and **stands on the empty pan A**, which stayed down, because an empty
   rope is balanced.
7. **Fire pulls his lever.** Door B opens, the stone rolls onto pan B: 3 against 2, pan B sinks and
   **Earth rides pan A up**. He hops into his room. Everyone is home.

The recorded solution takes 21.1 s with all three gems; par is 45 s.

## Why each player is needed

- **Earth** is the only heavy player and the only one who can move the stone. Only his weight on the
  hill plate sends it down for Fire. Only his weight in the seat opens the sluice before the stone is
  there. Only he can haul it to hill B. Without him the stone never leaves hill A.
- **Water** is the only one who can cross the water under the sluice, and the only one whose pad
  freezes the pool. Without the ice Earth reaches neither the hill plate nor the ramp.
- **Fire** is the only one in the hoist's pit, so only he can be the first ride. The second fall
  needs a release from somebody already at the top, because nobody is left below, and his lever is
  the only one up there. (`check` confirms: the level can't be finished while any one of the three
  waits in its door.)

## The insight

The stone you dropped to lift Fire is still the only counterweight there is, and it cannot go back
up the hill it came from. It has to be carried to the **other** end of the rope, so that falling on
pan B lifts pan A, with Earth standing on the very pan he has just unloaded. Two smaller turns sit
on either side of that: the sluice is keyed by the pan's seat, which Earth can occupy before the
stone does; and after the first fall the only way to get behind the stone is to push it backwards.

## Likely failures and how players recover

- **Water heads for her pad first.** The sluice is shut. Nothing opens it except weight in the pan's
  seat, and the stone isn't there yet. Recovery: Earth sits in the seat.
- **Earth tries to reach the hill plate straight away.** The pool is open water under a one-tile roof,
  with no jumping and no riding over it. Water has to freeze it first.
- **Earth gets up from the seat before Water is through.** The sluice shuts; he sits down again
  (recovery case 3).
- **Earth tries to push the stone east from the far side.** He can't; he has to shove it west off the
  pan first. If he shoves it all the way across the hall, the west end rises into a wall and the stone
  rolls back down; he backs off, hops over it and hauls from there (recovery case 1).
- **"Put the stone back on hill A."** There's no way up to hill A. Looking for one is how players find
  hill B.
- **Fire pulls his lever early.** Harmless: door B also needs weight in the seat. It opens for a moment
  while the stone is still on pan A, shuts as soon as Earth shoves it off, and opens again exactly when
  Earth sits on the empty pan (recovery case 2).
- **Fire steps off pan B while the stone is rolling.** He can't: the drop onto pan B is three tiles,
  so once aboard he rides. Pan B can never be sent up empty, and door A needs him on it anyway.
- **Earth stands in the seat while the stone comes down.** He can't: he is on the hill plate when it
  falls. Even if he could, the rope only stops on him and carries on when he steps out (measured).
- **The stone stops on the ramp.** It can't get away from Earth there. A rolling stone rests against
  whoever stands below it, and the ramp's two-tile headroom leaves no room to hop it, so there's no
  case for letting it roll back.
- Deaths are only possible by walking into visible liquid: Water onto the mud seat, Earth into the
  open pool, Earth over the sludge at the foot of chute B. The first two can only happen before the
  first fall, when nothing has been lost.

`node levels/hillside_hoist/recovery.mjs` plays cases 1-3 and wins each with nobody dead.

## Shortcuts that were closed

- **Water ferries Earth over her pool** (the carrier's own liquid is safe for a rider). The pan's seat
  between the hall and the pool is mud, which kills her, and the pool is roofed one tile high, which
  leaves no room for a rider. Script: `water died` on the seat.
- **Earth jumps the pool without the ice.** Under a one-tile roof there is no jumping. Script:
  `earth died` stepping onto the water.
- **Water boosts Earth up pan A's empty shaft into his room**, skipping the haul and the second fall.
  The only column open overhead is the pan's own (the hall's ceiling is rock everywhere else), its seat
  is mud, and the room's floor is 8 tiles above the seat, beyond any two-player boost anyway. Script:
  `water died` on the seat.
- **Riding alongside:** both pans are one tile wide, so nobody rides with the stone or with Fire.
- **Holding gates open** (`check`'s three ? notes): door A stands in a sealed pocket nobody can reach.
  Holding door B lets nobody anywhere: past it is a chute ending in a tile of sludge under a one-tile
  roof, and a body in the door blocks the stone it exists to release. Holding the sluice lets nobody
  but Water anywhere useful: the room behind it holds only her pad and her door, and while Earth is
  holding it he isn't in the seat or hauling.
- **Earth as the counterweight instead of the stone:** pan A's raised position is only reachable
  through hill A's sealed pocket, and pan A's lower stop can only be stood on after the stone has
  sunk it.

## Length

The level ends at 21 s. Two further phases were tried on paper and dropped:

- **Fire rides the empty hoist down first.** The rope starts the other way round, and Fire has to
  sink pan B to raise pan A under hill A. It turned out to be one forced step with no choice in it,
  plus a ride of waiting.
- **Water keeps the emptied pan down while Earth hauls**, with pan B given half a body of its own so
  an empty pan A springs up. That makes the most natural mistake, shoving the stone off an unattended
  pan, unrecoverable: pan A rises out of everyone's reach and the second fall can never land.
- A third fall to lift Water is out too. The stone ends at the bottom of pan B's shaft, and getting it
  back to hill A is a fourteen-tile climb: walking, not puzzle.

## Kinship with the campaign

Nearest in the campaign is **Ballast** (`l38_ballast`), where for once someone has to lift Earth and
the light players are only just as heavy. There, the players are the weights. Here, no player is ever
the counterweight. The only weight is a stone that nobody can lift and that arrives by itself, and the
puzzle is getting it to the *other* end of the rope. **Flash** (`l73_flash`) also lets a rolling
boulder loose by a plate, but as a key passing over a plate, not as the rope's load.

In this repo, **Last Aboard** (`last_aboard`) is nearest by ingredients. There, a stone on the rope
lifts Earth and Earth lifts the rest. Here the stone is never on the rope until it rolls there, and
it has to be hauled between two hills to work each end once. **Both Ends** (`both_ends`) shares a stone
with two claims at opposite ends of a lift, but there Earth covers whichever end the stone has left.
Here the stone itself does both ends of one rope, in turn.

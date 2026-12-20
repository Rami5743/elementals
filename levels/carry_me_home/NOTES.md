# Carry Me Home — design notes

**Introduces:** each player's home stands in the other's liquid, so each can only be carried home by
the other, and the key to the first one's way lies at the last one's home: the ferry has to be
carried home first, light his lamp, and be fetched straight back out (idea
`ferry-calls-at-his-own-home`, coined for this level).

Fire + Water, motor off. One element barrier (the flames under Fire's tunnel). Everything else is
liquids, two lamps (torches) and one freeze pad.

## The map

- **Upstairs** (floor row 14): the hall where both start. To the west, Water's tunnel, one tile
  high, floored with water (only she can walk it), ends at her trapdoor. To the east, Fire's
  tunnel, one tile high, floored with lava (only he can walk it), passes a lamp and ends on a
  floor of flames over the storey below.
- **Downstairs** (floor row 19): Water lands at the west end. A pond under a two-tile roof holds
  Fire's island (three tiles of rock, his door in the middle, a lamp on its west tile). East of it
  the bank under the flames, then a gate, then a lava lake under a two-tile roof. Water's door
  stands on a one-tile shore at the far end of the lava, and her **freeze pad is under her door**:
  being home is what freezes the pond round Fire's island.

## The intended solution

1. **Fire** walks his lava tunnel. On the way he lights the lamp in it, which opens Water's
   trapdoor; he waits beside the flames at the end.
2. **Water** walks her water tunnel and drops through her trapdoor to the storey below.
3. She wades the lower pond (past Fire's island) to the bank, stands under Fire's flames and jumps:
   touching them from below puts them out. Fire drops through.
4. **Fire climbs onto Water's head.** She wades out to his island and he steps off onto it, lighting
   his lamp: the gate to the lava lake opens.
5. **He climbs back onto her head** and she carries him back to the bank. (He must not stay home.)
6. **Water climbs onto Fire's head.** He wades the lava to her shore and she steps off into her
   door, onto her pad: the pond freezes.
7. Fire wades back out of the lava and walks home over the ice. Both are home.

Gems: Water's is two tiles up at the west end of the bank (a hop on her way to the flames); Fire's
is in a notch in the lava lake's roof (a hop on his way back from her shore).

Recorded solution: 24.8 s. Par 50 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Fire** alone walks lava: he lights the lamp in his tunnel that opens Water's trapdoor, he lights
  his island's lamp that opens the lava gate (Water can't light lamps), and he is the only one who
  can carry Water through the lava to her home.
- **Water** alone walks water and puts out flames: she is the only one who can reach her trapdoor,
  the only one who can reach the flames (from below), the only one who can carry Fire through the
  pond to his island, and her pad is the only thing that freezes the pond.
- `check` confirms it: neither can finish while the other idles in their door.

## The insight

Every home is across the other's liquid, so every trip home is a ride, and the **last** one home
has nobody left to carry him. So the first one home must leave him a road: Water's home is her
freeze pad, and the ice it makes round Fire's island is his way home. Water therefore has to be
home first, and Fire last. But the gate to Water's lava lake opens from a lamp on Fire's island,
and Fire is the only ferry through the lava: so Fire has to visit home first, and **leave it
again**, before he can take Water to hers.

Upstairs the same reversal comes first, smaller: the flames on Fire's way down can only be put out
from underneath, so the one who goes down first has to be Water, who then opens his way from
below.

The hard requirements, answered:

- **Eight dependent steps, three states of the map:** the eleven steps above, none of which can be
  moved earlier; the map changes at the tunnel lamp (trapdoor open), the flames (a way down for
  Fire), the island lamp (gate open) and Water at home (the pond is ice).
- **Two mechanisms whose interaction is the puzzle:** carrying through liquids (who can be taken
  where) and the keys that sit at the homes (the island lamp, the pad under Water's door): the keys
  decide the order of the rides.
- **An interlock:** going home strands you. Water at home can never leave on her own, and Fire at
  home can never leave on his own; whoever goes home has given up being anybody's ferry.
- **Counter-intuitive steps:** Fire has to be taken home and brought straight back out again; and
  upstairs, Water has to leave Fire behind and go down first to open his way.
- **One resource, several claims:** each player is the only ferry through their liquid. Fire as a
  ferry is wanted at his island (to light the lamp), in the lava (to carry Water), and at home.
- **The order is forced and not on the map:** nothing on the wall says who goes home first; it
  follows only from noticing that the last one home has no carrier, and that the pad is under
  Water's door.
- **In one sentence:** each of you can only get home on the other's head, so Water must be home
  first and freeze Fire's way, but first Fire has to call at his own island to open hers.

## Length

The recorded solution runs 24.8 s, under the 30 s mark. The further phase I built and took out was
an upstairs ride: Water wading a pond with Fire on her head to a lamp hung over it, which opened
her trapdoor. It made the level 27.9 s, but it was not puzzle: a ride out to a lamp and straight
back with nothing to decide, the same carry the lower storey teaches with stakes, and the move
another 2-player level (Shoulder Keys) is built on. Its pond also ended at the mouth of Water's
one-tile tunnel, where the roof scraped Fire off her head into the water (and a stone sill there
only turned the death into a soft-lock). The lamp now hangs in Fire's own tunnel instead. A second
round of ferrying (making Water leave her home again) would only repeat the same ride.

## Likely failures and how players recover

All proven in `recovery.mjs` (each case recovers in place and still wins with nobody dead):

- **Fire stays home after lighting his lamp** (the tempting plan: he's home, job done). Water finds
  the lava gate open and nobody to carry her. She swims back to the island, he climbs onto her
  head, and they carry on. Cost: one return trip.
- **Water walks into her one-tile tunnel with Fire on her head.** The tunnel's roof scrapes him off
  onto the hall floor (the tunnel's mouth is rock, not water); she drops, and he simply goes on to
  his flames.
- **Fire stands on his flames when Water puts them out.** He drops onto her head; he steps down and
  they carry on.
- **Fire tries to carry Water to the lava before anyone has been to his island.** The gate is shut;
  he walks back and she climbs down.
- Other mistakes cost nothing: Water at her trapdoor before the lamp simply waits; Fire can't come
  down before Water has opened his flames; the pond, once frozen, stays frozen as long as Water is
  home, and she can't leave home except on Fire's head (her shore is one tile wide), so the ice can
  never thaw under him. Nothing can be lost: lamps stay lit, flames stay out, the gate only opens.
  There is no soft-lock: whoever is downstairs can always reach whoever else is downstairs.

The only deaths are walking into a liquid that isn't yours, or stepping off your carrier's head
over one, both in plain sight.

## Shortcuts that were closed

Each is a script in `shortcuts` in solution.mjs, and `check` fails if one finishes:

- **Water crosses the lava alone** (with Fire staying home): the lava lake is seven tiles under a
  two-tile roof, and she dies in it.
- **Fire reaches his island without the ice:** four tiles of pond under a two-tile roof from the
  bank, five from the west; he dies in it.
- **Fire carries Water before visiting his island:** the gate is shut (`fire could not reach x=36`).
- **Fire rides Water down her trapdoor:** her tunnel is one tile high, so its roof scrapes him off
  at the mouth; she goes down alone and he is left upstairs.
- **Water puts the flames out from above:** they lie at the end of a one-tile lava tunnel, rock on
  every other side. **Fire lights a lamp from Water's head:** the island lamp sits low on the
  island floor; a rider passes over it without touching it, so he has to set foot on the island.
- **The ? note on the lava gate** (a gate that can be held on a head): it is opened by a lamp, and
  a lamp never goes out, so the gate never closes again; holding it skips nothing.

## Kinship with the campaign

- **Ice & Flame** (`l04_ice_and_flame`): two tunnels, each player clearing the other's barrier. Here
  upstairs each tunnel is opened by the other too, but the flames can only be reached from below,
  so the order is reversed and Water has to go first, alone.
- **Hot & Cold** (`t02_hot_and_cold`): each player wades their own liquid to a lever. Here nobody
  goes anywhere useful in their own liquid alone: the wading is always to carry the other.
- **Crosswind** (`l14_crosswind`): Air carries a passenger through her mist. Here both are ferries
  and both are passengers, and the puzzle is the order of the rides, because the last ferry home
  has nobody to ride.

Nearest in this repo at 2 players is **Shoulder Keys**, which shares the head-ride through the
other's liquid but is about reaching keys hung over the lakes; here the keys are at the homes and
the question is who can be the last one home.

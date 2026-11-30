# Burning Bridges

**Introduces:** flames as a floor. A firewall is solid to Fire as well as everyone else, so a
block of flames set into a floor holds Fire (and a crate) up, while Water puts it out the moment
she touches it, from above (it goes out under her feet and she drops through) or from below (she
jumps into it from the room underneath). The same block is Fire's footing and Water's door.

Map, top to bottom: **the roof** (Fire starts at its west end, with the crate in the middle),
**the hall** (Water starts in its east room, behind door D1), **the lower hall** with the exits
behind door DE. In the roof floor: flames T1 (west, over the hall) and T3 (east, over Water's
room). In the hall floor: flames T2, and a wooden hatch (`=`) that players drop through and jump up
through but a crate cannot pass. East of everything, behind a lava moat, is the shaft with two
flame steps, the only way between the roof and the hall.

## The intended solution

1. Fire walks east across the roof (over T1: the sign says *Flames hold Fire up*), hops the crate
   without pushing it, crosses T3 and the crate stopper, and drops down the shaft onto the flame
   step and the shaft floor.
2. He wades the lava and stands on plate P1 in Water's room. D1 opens; Water walks west.
3. Water walks onto T2: it goes out under her and she drops into the lower hall, onto the plate
   cradle. She hops west over the ledge for her gem, climbs the ledge and jumps up through the
   hatch back into the hall.
4. Meanwhile Fire leaves P1 (D1 shuts: he is now on the wrong side of it for good) and climbs
   back up: lava, flame step, the high flame step where his gem is, the roof.
5. Water stands under T1 and jumps into it from below. The roof is open.
6. Fire, east of the crate, pushes it the length of the roof into the T1 hole. It drops into the
   west end of the hall; he jumps down after it.
7. From the crate's west side Fire pushes it east, under two low lintels and across the hatch (the
   hatch holds it), to the hole where T2 was. It falls into the cradle onto plate P2, and DE opens.
8. Water has gone down the hatch and is waiting by DE. Both go home; the crate stays on P2,
   holding DE for whoever is last.

About 34 s for the script.

## Each player's role

- **Fire** is the only one who can stand on flames, so he alone can use the flame steps between
  the roof and the hall, and he is the only one who can ever reach the crate. He also has to give
  up the roof first to hold Water's door, and then comes back over the top.
- **Water** is the only one who can open a floor of flames. She opens T2 by walking onto it and T1
  by jumping into it from below. Without her the crate can never leave the roof.

## Why each player is necessary

- Water cannot reach the roof at all. The flame steps are behind the lava moat, and the T1 hole is
  four tiles above the hall floor: one more than her jump, even from Fire's head. So the crate,
  which has to end on P2, needs Fire.
- Fire cannot put out flames, and he cannot hold D1 open and pass it. The roof only opens from
  underneath, from the west hall, and Water gets there only through D1. So Fire has to go down,
  hold the door, and climb back.
- DE stands in front of both exits and is held only by P2, so the last player home needs the crate
  on P2. Neither player can stand there and still get home.

## The insight

The flames are not an obstacle; they are the floor. Fire walks on them, and Water's whole job is
to burn the right floor from the right side. Two parts are counter-intuitive. Fire starts right
next to the crate and has to walk away from it, all the way down to Water's room, because only she
can open the roof and she can only get under it through a door he must hold. And Water has to burn
a hole in the floor somebody is about to need. One sentence: *Fire walks on fire, Water takes the
floor away, so the crate travels by holes Water burns.*

## Likely failures and how players recover

- **Water holds P1 and Fire walks through D1.** Fire is then in the west hall with nothing he can
  do: he cannot burn the roof, and the crate is up there. Recovery: Water stays on P1 while he
  walks back east through D1, and they swap. It costs one walk.
- **Fire pushes the crate east instead of west** (the obvious direction from where he starts).
  It stops against the crate stopper, standing on T3, with nobody able to get behind it. Recovery:
  Water jumps into T3 from her room underneath. The crate drops onto her head (measured), and
  when she carries it west through D1 (Fire on P1) the lintel at x 13 scrapes it off right beside
  T2. Fire then goes over the roof and comes down through T1 once Water has burned it. That is a
  second, slower solution, not a dead end.
- **The crate drops through T1 onto Water's head** (she burned the roof while it stood on it). She
  wears it as a hat. Every way out of the west end of the hall runs under the low lintels at
  x 7 and x 13, which scrape it off onto the hall floor (measured: it stays at x 5.4 when she
  walks east), where it can still be pushed to T2.
- **Pushing the crate down the hatch.** The hatch is a wooden ledge, so the crate just stands on it
  and can be pushed on. Players learn here that the crate goes down only through burnt holes.
- **Water drops into the lower hall too early, or twice.** The ledge under the hatch is a two-tile
  step, and from it a jump goes up through the hatch, so the lower hall always leads back.
- **Pushing the crate off P2.** It cannot be done. P2 sits in a cradle between two one-tile bumps,
  so the crate that falls in stays there. Players hop the bumps.
- Nothing can strand Fire. The flame steps are out of Water's reach, so they never go out, and the
  roof is always reachable from the shaft.

## Shortcuts that were closed

All four are scripts in `solution.mjs`, and `check` proves each fails:

- *Water holds her door and Fire walks through instead.* The roof never opens, and DE stays shut.
- *The crate stays on the roof and Fire holds P2 himself.* Water gets home and Fire cannot: DE
  closes the moment he steps off.
- *The crate goes down the players' hatch.* The hatch holds crates.
- *Water climbs onto the roof through the hole she burned.* It is four tiles up: out of reach
  from the floor, from Fire's head and from the crate.

Also checked by layout. Water cannot jump the four-tile lava moat to the flame steps. Every door
reaches its ceiling. The crate stopper keeps the crate out of the shaft, where it would end up in
the lava for good. D1 is a long way from P1, and both doors are far from their plates.

## Kinship with the campaign

The nearest campaign level is **Ice & Flame** (`l04_ice_and_flame`), where Water puts out flames
that block Fire's way. Here the flames are never in Fire's way: they are his floor, and putting them
out is how things (the crate, and Fire himself) are posted down a storey. Of this repo's levels,
**Pantograph** shares the most props (a crate, Fire and Water, a two-storey hall), but its idea is a
crate riding on heads; here a worn crate is only a misplay the lintels undo.

# Leg Up

**Introduces:** a closing gate rests on whoever is under it, at their height, and Air is two pixels
too short to hold one for Water — unless Air stands on the crate or wears it, which makes Air the
tall one, so the crate decides who can hold a gate for whom.

Water + Air, motor off. Three gates. Gates 1 and 3 open only while Water holds a button standing in
her own water (a basin in a loft under a one-tile roof, three tiles up), so at those gates Water is
always the one left behind on the button and Air has to be the prop. Gate 2 opens on a light plate
anybody can stand on.

Measured: a gate coming down on Air rests at 28 px, on Water at 30 px; on Air standing on the crate,
or on the crate worn on Air's head, at 56 px. Whoever is no taller than the prop follows under it.

## The intended solution

1. **Leg up.** Air stands under the first loft's wooden ledge; Water climbs on Air's head and jumps
   up into the loft, then stands in her basin holding the button. Gate 1 opens.
2. **Gate 1: Air on the crate.** Air pushes the crate into the doorway and stands on it. Water lets
   go (the gate comes down onto Air at 56 px), climbs down, and pushes the crate, Air riding on it,
   out under the gate; the gate rests on Water as Air leaves it and she walks out after.
3. **The first step.** Water pushes the crate on until it stops against a one-tile step, standing on
   a grating. A crate never goes up a step. Air drops through the grating into the pocket below and
   jumps up under the crate: it goes on as a hat.
4. **Gate 2: the roles flip.** (The plate stands on the one rock tile among the gratings in front
   of gate 1.) The plate gate looks like the easy one: stand on the plate, let the
   other duck under and hold it, walk through behind. But Air in the hat is 56 px tall now and cannot
   follow under a gate Water holds. So Water holds the plate and Air, in the hat, walks under the gate
   and holds it; Water lets go, climbs the step and walks under the hat.
5. **Hat off.** The passage under the second loft is one tile high: no hat goes through it. Air drops
   through the grating under the loft's ledge (the crate stays lying on the grating) and comes back up
   beside it.
6. **Leg up again.** Air stands at the foot of the ledge; Water climbs Air into the second loft and
   holds the third button.
7. **Gate 3: Air in the hat.** Air pushes the crate through the low passage to the last step, where
   it stops on the last grating; drops into the pocket, comes up wearing it, climbs the step and stands
   under gate 3. Water lets go, climbs down, and walks under the hat. Both go home.

Both gems are a short detour that uses the level's idea. Water's hangs above the crate's starting
place, out of her own reach from the floor: she takes it from a leg up (the crate, or Air's head).
Air's lies at the west end of the first pocket, under the grating in front of gate 1, a short walk the wrong way before putting the hat on.

## Why each player is needed

- **Water** is the only one who can hold gates 1 and 3: their buttons are in her water under a roof
  one tile high, where nothing but Water can stand. She also needs Air's head (or the crate) to reach
  either loft at all.
- **Air** is the only one who can be the prop at those gates, since Water is on the button, and is
  the only one who can carry the crate up a step, because only the one under a grating can put the hat
  on and Water is needed elsewhere. At gate 2, once Air wears the hat, only Air can hold the gate for
  the other.

## The insight

The gate does not care who opened it, only how tall the thing under it is. Air is the short one, so
Air's body is worthless as a doorstop for Water; the crate is a stilt that makes Air tall. And once
Air wears it, Air stays tall: the plate gate, which a player solves on reflex (the one on the plate
sends the other under), has to be solved the other way round.

## Likely failures and how players recover

- **Water holds the button and Air walks through gate 1 alone** (the first plan almost everyone
  tries). Air cannot get back, and Water cannot get under a gate resting on Air. Recovery: Air steps
  back under the gate before Water lets go, or Water presses again and Air walks back.
- **Air stands under gate 1 bare-headed and Water lets go.** The gate rests at 28 px: Water is
  stopped two pixels short. Recovery: Water climbs back to the button, the gate lifts, Air fetches the
  crate. (Scripted as a shortcut.)
- **The crate alone in the doorway.** Same 28 px. (Scripted.)
- **At gate 2, Air in the hat on the plate and Water under the gate.** Air cannot follow. Recovery:
  Water steps back out while Air still stands on the plate (the gate is open the whole time), and they
  swap. (Scripted.)
- **Air drops the hat in the first pocket and does gate 2 bare-headed.** That passes gate 2, but the
  crate is left below the step behind a shut gate and gate 3 cannot be passed: a lost crate. They see
  it as soon as they reach the last step.
- **Air walks into the low passage wearing the hat.** Measured: the passage scrapes it off at its
  mouth, where it lands on the grating under the ledge, and Air walks on through, ending up on the
  wrong side of it. Recovery: Air comes back, pushes it a little further onto the grating, drops into
  the pocket and comes up on its left.
- **Pushing the crate backwards into a corner.** A crate can only be pushed, so a corner with nobody
  able to stand behind it would lose it for good. There are three places a backward push can end:
  the west wall of the first hall, gate 1 seen from the second hall, and the first step's wall seen
  from the third hall. Each is floored with a grating over a pocket, so the wedged crate is always
  standing on a grating. Air drops into the pocket, comes up under it wearing it, and either puts it
  down on the grating a tile or two further out (where it can be pushed again) or simply carries on
  with the hat, which is what the next step wants anyway. Proved by three recovery runs in
  solution.mjs (`LEGUP_PROOF=west|gate1|step node kit.mjs check leg_up`). Each pushes the crate into
  its corner, checks it is wedged, recovers it, and finishes the level with both gems: 41.7 s,
  35.4 s and 38.0 s, all inside par. No other spot stops a crate with nobody behind it. Every east
  push ends against a closed gate (pusher behind it) or a step (on a grating), and the crate never
  reaches the high floors except as a hat.
- **Water drops into a pocket.** She cannot jump out alone (the grating is 96 px above the pocket
  floor, her jump is 86). Measured: she gets out from Air's head, so Air drops in and is her leg up
  once more. It costs time, not the level.

## Shortcuts that were closed

- **Holding a gate with a head** — check's three ? notes (g1, g2, g3). Holding a gate is the level's
  mechanism, not a shortcut around it; what matters is who is under it. At g1 and g3 the opener is
  always Water on her button, so a hold can only ever be Air's: bare-headed it holds at 28 px and
  Water cannot follow (shortcuts 1 and 2 prove it at g1; g3 is the same gate with the same button).
  At g2 either player can hold the plate, but the crate has to go through with them, and it can only
  go up the step as Air's hat, which makes Air too tall to follow under Water (shortcut 3 also tries
  doing g3 afterwards without the crate, and fails at the gate).
- **Jumping a gate**: every gate reaches the ceiling with rock above it.
- **Air on the button**: the buttons are in Water's water under a one-tile roof, and they are hold
  buttons, so a passing jump cannot hold them.
- **Water reaching a loft alone**: the ledges are three tiles up (her jump is 2.7).
- **A crate up a step without the hat**: crates cannot be pushed up a lip, and the hat goes on only
  from under a grating.
- **Stacking on Air under the gate while Water holds the button**: the buttons are six to seven
  tiles from their gates; the gate shuts on Air long before Water could climb on.

## Kinship with the campaign

Nearest is **Low Bow** (a gate stops at the height of whoever holds it up), where the point is that
Air's hold lets nobody else through. Here that is only the first wrong plan: the level is about
changing the prop's height. The crate as a stilt under Air, then as a hat on Air, and the consequence
that the hat swaps which partner may hold a gate for the other, are not in the campaign. Among this
repo's levels, **Top Hat** uses the crate hat to ground its wearer in the wind; here it is a height.
Novelty check: PASS (invented) on `hat-raises-the-doorstop`.

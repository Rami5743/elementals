# Two Wells

**Introduces:** a lift parked under a one-tile well, which carries up only what can stand on the
well's surface: Water's well takes Fire only on her ice, Fire's lava well takes Water only on a
floating crate.

Fire + Water, challenge: mind (no jump or timing a miss of which costs anything). Solution 35.0 s,
par 75 s.

## The map

- **Hall** (bottom, where both start). Water's well is one water tile at the foot of a one-wide shaft,
  entered through a one-tile-high doorway; its lift rests just under the water. The **call plate**
  on the hall floor runs that lift.
- **Gallery** (middle). The water shaft comes out through a one-way tile in the floor. A three-tile
  **shelf** carries the **freeze pad** and a **plate on the same tile**: whoever stands there runs
  both lifts, and if it is Water, the well also freezes (ice lasts 50 s after she leaves). Fire's
  lava well is one lava tile at the foot of a walled shaft behind a two-tile-high doorway; its lift
  rests just under the lava.
- **Attic** (top). The lava shaft comes out through a one-way tile. The **crate** starts here, next
  to a **hole in the attic floor** (the chute) that drops into the gallery. A **lever** also runs the
  lava lift. Both exits are in the attic.

Measured (scratchpad probes, then `check`): a lift parked under a liquid tile rises through it and
carries whatever stands on the surface: the liquid's owner, a crate floating there, and anyone at
all while the pool is frozen. Nobody can ride it up from below (the liquid is solid from
underneath). Freezing a pool changes nothing for lifts or crates, only for players. Both shaft mouths
are one-way tiles, so a lift going back down leaves its riders standing at the top: nobody ever rides
down, and nobody can fall into either well from above unless they press Down on purpose.

## The intended solution

1. Fire stands on the call plate; Water walks onto her own well and rides it up to the gallery.
2. (Fire jumps for his gem high in the hall while he waits; Water jumps for hers by the shelf.)
3. Water hops onto the shelf. The well freezes, but the lift goes up empty, because the shelf plate
   runs it too. **She steps off again**: the lift sinks back down through the ice.
4. Fire walks onto the ice. Water steps back onto the shelf: the lift rises through the ice and carries
   Fire up to the gallery.
5. Water steps off (both lifts go down), Fire walks onto his lava well, Water steps back on: the lava
   lift carries Fire to the attic.
6. Fire pushes the crate down the chute into the gallery.
7. Water steps off the shelf, pushes the crate into the lava well (right in, against its far wall) and
   hops onto it.
8. Fire pulls the lever: the lava lift carries the crate and Water up. Both walk to their exits.

## Why each player is needed

- **Fire** is the only one who can hold the call plate while Water rides her well (nobody else is in
  the hall), the only one who can stand on the lava well, so the only one who can reach the attic
  first, send the crate down to Water and pull the lever under her. Without him Water never leaves the
  hall.
- **Water** is the only one who can freeze the well, and the plate that runs the lift is on the same
  tile as the pad, so she is also the one who works it. She is the only one who can ride her own well
  without help, so she has to go up first. In the second half she works the shelf again for Fire's
  lava well and is the passenger on the crate.
- Each player rides the partner's well on something the partner provides: Fire on Water's ice, Water
  on the crate Fire sends down. Neither well can be ridden by its non-owner any other way (both
  proved below).

## The insight

"A well's lift only takes what can stand on the well." Fire cannot stand on water, so Water has to
make him a floor; Water cannot stand on lava, so she has to bring her own. The step people miss is the
**un-press** in step 3: standing on the shelf freezes the well and calls the lift at the same moment,
so the lift is already gone up when Fire's floor appears. Water has to let go of the plate she has just
pressed, let the lift sink back under the ice, and press it again once Fire stands on it. Undoing her
own press is the interlock: whatever she does on that tile happens to both of the things it is wired
to.

## Likely failures and how players recover

Proved by `node levels/two_wells/recovery.mjs` (each mistake is played, then the companion steps
finish the level):

- **Water stays on the shelf and Fire walks onto the ice under the raised lift.** When she steps off,
  the lift comes down onto Fire's head and stops there (lifts never crush). He steps back into the
  doorway, it goes on down, and she presses again with him on the ice.
- **Water leaves the crate overhanging the doorway** (pushed only until it drops into the lava) and
  Fire pulls the lever: the lift jams with the crate caught on the rock over the doorway. Fire pulls
  the lever back, the lift sinks, Water pushes the crate right in, and Fire pulls it again.
- **Fire pulls the lever before Water is on the crate**: the crate rides up alone and stays on the
  lift in the attic. Fire pushes it back down the chute, lets the lever go, and Water floats it again.
  (This is why there is no kerb in the attic: a crate that comes up alone must always be able to go
  back to the chute.)
- **Fire falls down the chute after the crate**: he is back in the gallery, and Water works the shelf
  for his lava well again.

Other wrong plans, and why they cost only time:

- *Send the lift up from the shelf and let Fire wait by the well*: the lift rises empty. The well is
  ice; nothing is lost; step off and on again.
- *Water waits too long after stepping off*: the ice lasts 50 s, far longer than the lift takes.
- *Fire walks onto the unfrozen well, or Water onto the lava*: certain death, as everywhere in the
  game, and both are plainly liquid of the wrong colour. Neither is on any route.
- The one strand: Water presses Down on the gallery's one-way mouth and drops back into the hall with
  Fire upstairs. If the ice is still there Fire can drop after her and they start again; once it has
  thawed nobody can stand on the call plate for her. The group's `stuck` test reports it and the game
  suggests a restart. Dropping through the mouth has to be done on purpose and leads nowhere useful.

## Shortcuts that were closed

The first four are scripted in `solution.mjs` and fail in `check`:

- **Fire rides Water's well while it is water** (he holds the call plate for her, then walks on): he
  dies. The only plate that runs the lift without freezing it is the call plate, and he cannot stand
  on it and on the well at once.
- **Water walks onto the lava well without the crate**: she dies.
- **Fire jumps for the attic from Water standing on the floating crate** (he drops down the chute,
  climbs onto her head in the lava shaft and jumps six times): the attic's one-way mouth is out of
  reach. The shaft is walled at the gallery, so nobody can hop onto a rising platform from the side,
  and the lava doorway is two tiles high (room to hop onto the crate, not to climb further).
- **Fire leaps for the chute from Water standing on the shelf** (the highest standing point in the
  gallery; four tries): the chute is six tiles from the shelf and the attic floor six tiles above the
  gallery floor, out of reach.
- **Riding a stack up a well**: the water well's doorway is one tile high (nobody climbs onto anyone
  there), and in the lava well a stack needs someone else on the shelf or the lever, and there are only
  two players.
- **Gates held open with a head**: there are no doors. `check` prints no `?` notes.
- **The crate as a step**: it never comes down to the hall (the gallery mouth is one-way). In the
  gallery, a crate with Water on it is exactly the height of the floating crate in the scripted stack
  shortcut above (both stand 28 px above the gallery floor), which does not reach the attic.

## Kinship with the campaign

Nearest campaign level: *Dumbwaiter* (a lift carries a boulder past a ledge). Nearest here: *Fly Ball*,
where a lift parked under lava fishes out a stone that missed. Neither has a player board a lift by
standing on a liquid, nor makes the partner build the floor that lets the wrong element board. The
freeze pad sharing a tile with the lift's plate (so the freeze also sends the lift away) is new as far
as `catalog/BRIEF-2p.md` shows.

What I tried first: a crate floating on a pool being pushed only while the pool is frozen (it is
`float-moves-only-for-its-wader`), Water putting out a lit torch (she cannot), and a door pushing a
player into her own pool (it rests on her instead). The lift-through-a-well behaviour was the first
one nothing uses.

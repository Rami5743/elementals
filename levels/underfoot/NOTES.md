# Underfoot

**Introduces:** every way up is a hole over somebody's pool, so whoever is the ladder stays below,
and the one machine that takes the last one up decides the whole climbing order — which comes out
the other way round one storey higher.

Fire + Water + Earth, motor off (nothing but thinking). Solved in 21.9 s; par 45 s (2×).

## The rule the level is built on

Each hole is one tile wide and three tiles above the pool under it: nobody jumps that high, but a
jump off a partner's head does. The only tile under a hole is the pool itself, and a liquid is a
floor only to its owner, so the ladder under a hole is always the pool's owner, and the owner can
never climb their own hole. Every climb leaves its ladder below. By ladders alone the party can
never all get up: on every storey exactly one is left at the bottom.

What takes that last one up is a cage on a rope. Its bay stands past the lava, so only Fire ever
gets to it, and its pan is up in the room above, where only Earth's weight pulls it down (on a
rope Fire weighs 1 and the empty cage ½; Earth weighs 2, Water only 1). So on each storey **Fire
is last and Earth has to be up before him** — and that fixes who has to climb whom.

## The intended solution

Downstairs (the ground hall; pools left to right: mud, water, lava; the bay past the lava):

1. Water walks through her pool to Earth's bank. Earth climbs onto her head, she carries him into
   the column under the water hole, and he jumps up into the west loft.
2. Water walks back to the lava's bank. Fire stands in his lava under the lava hole; Water climbs
   his head and jumps up into the west loft too.
3. Fire walks on through the lava crawl into the bay and stands on the first cage.
4. Earth stands on the first pan: it sinks into its well and the cage brings Fire up into the east
   loft. Earth climbs out of the well (a ledge, then the loft floor).

Upstairs (the loft floor; mud hole, then lava hole, then the second bay):

5. Earth walks along the west loft (hopping over Water where the loft is three tiles high) into his
   mud under the mud hole. **Now Water climbs Earth** and jumps up into the top-west room, her home.
6. Earth walks through his mud crawl to the east loft. Fire stands in the upstairs lava under its
   hole; Earth climbs Fire's head and jumps up into the top-east room.
7. Fire walks through the lava crawl to the second cage. Earth stands on the second pan, the cage
   brings Fire up beside him, and Earth steps into his home beside the pan's well.

Gems: Earth's is above his starting ground (a jump while Water comes); Water's is in the high part
of the west loft (a jump while Earth rides the pan); Fire's is over the hole Earth came up upstairs.

## Why each player is needed

- **Fire** is the only one who can stand under a lava hole and the only one who can walk to a
  cage. Twice he is the ladder out of his lava, and twice he is the one left below.
- **Water** is the only ladder out of her pool, and the water hole is the only way Earth reaches
  the first pan. Upstairs her home is reached only by the mud hole, so she has to climb Earth.
- **Earth** is the only weight that pulls a cage up, and the only ladder out of the upstairs mud.
- Each player is needed on both storeys; the checks confirm the level cannot be finished while any
  one of them idles in their door.

## The insight

*Whoever is the ladder stays behind, so work backwards from the last one.* Fire must be last
(only he reaches a cage), so Earth must be up before him, and someone has to lift Earth: downstairs
that can only be Water, so Fire lifts Water afterwards. Upstairs there is no water: Earth can only
climb Fire, which leaves nobody in the mud for Water unless she goes first, so the order inverts.

Requirements from the difficulty bar:

- Steps that depend on each other: 1 → 2 → 3 → 4 → 5 → 6 → 7, each impossible earlier (Water can
  only lift Earth while she is still below; Fire can only leave his lava after Water is up; the pan
  only helps once Fire is aboard; upstairs Water must be up before Earth leaves the mud).
- Map states: party below; Earth and Water in the west loft with Fire below; all three on the loft
  floor; Water in the top room; all up.
- Interlock: every climb strands its ladder; riding a pan sends Earth into a well he has to climb
  out of; leaving the mud first strands Water for good unless Earth comes all the way back.
- Counter-intuitive: the heavy player rides the light one first downstairs; upstairs the order
  that just worked is exactly wrong.
- One resource, several claims: Earth's weight is the only cage key, and Earth is also a ladder
  upstairs; Fire is the ladder out of the lava and also the only cage rider.
- Two plausible wrong plans (below). The order is not written on the map: the holes look alike.
- One sentence afterwards: "The ladder always stays down, so the last one up has to be Fire."

## Likely failures and how players recover

All four are played through in `recovery.mjs` and win with nobody dead.

1. **Earth is the ladder downstairs** ("he's the strong one"): Water climbs him out of his mud into
   the west loft, and nobody is left in the water for Earth. Water drops down her own hole
   (Down on its grating) into her pool and is Earth's ladder after all.
2. **Fire lifts Water first:** the same problem; Water drops back down the loft's drop into the pit
   and walks back to her pool.
3. **Earth rides the pan before Fire is in the cage:** the cage goes up empty. Earth climbs out of
   the well and the empty cage sinks back. If Fire has walked onto the cage stop meanwhile, the
   sinking cage pushes him under its grating and parks on his head; Earth rides the pan again to
   lift it off him, Fire hops out and stands aside, and the ride is done properly.
4. **Upstairs, Earth climbs Fire first**, the order that worked downstairs. Water is stuck: her
   home is reached only through the mud hole. Earth goes back down through the second cage's
   grating and the bay's escape, Fire drops through the first cage's grating, is Earth's ladder out
   of the downstairs lava again and rides the first cage again, and the upstairs order is done the
   right way round. This costs about 20 s, and the sign and hints point at the inversion.

Every room has a way back down: a host drops through the grating over their own pool; the west
loft has a drop into a one-deep pit; both bays have an escape grating into a tunnel that comes up
through a grating in the middle ground. Dry sills beside the water hole and both upstairs holes
catch a rider scraped off by a crawl's roof.

The one death a mistake can cause: Fire carrying Water on his head into the downstairs lava crawl
scrapes her off into the lava (that pool has no sill, because the upstairs mud hole sits right
above it). It can only happen in the first seconds of the level. Checkpoints stand at the start of
the upstairs phase, in the west loft and in the east loft.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`), each failing for the reason named:

- **Fire ferries Earth over the upstairs lava to the second cage** (and so would skip being his
  ladder): the crawl over the lava is one tile high and scrapes Earth off onto the dry sill; the
  bay stays Fire's. (`earth timed out ... being carried into the second bay`, left at the sill.)
- **Upstairs, Earth climbs Fire first:** Water waits at the mud's edge for a ladder that never
  comes. (`water timed out waiting for a ladder in the mud`.)
- **Climbing back up the loft's drop:** the drop ends in a one-tile pit, so it is four tiles, and a
  jump off a partner's head falls short. (`water timed out waiting for landing in the loft`.)

Closed by the layout and checked by reasoning:

- **Stacks beside a hole:** every hole has its pool directly below it, and the floor beside it is
  under a two-tile ceiling, where a rider on a head has 4 px of room and cannot jump.
- **Ferrying over a pool:** every pool beyond its hole column is a crawl one tile high, so only its
  owner crosses it and a rider is scraped off.
- **Riding a cage beside the passenger, or being lifted by two light players:** cages are one tile
  wide; Fire and Water are never both in the room above a cage (Water can never reach the east
  side), and Fire alone (1) does not outweigh a cage carrying anybody.
- **Earth or Water in a cage:** both bays are past lava. Somebody who drops into a bay through its
  grating can only leave by the escape tunnel, which lands far from any cage.
- **Climbing the bays' escape shafts back up:** four and seven tiles; a head-jump reaches 3.6.
- No doors, plates or gates, so `check` has no held-gate notes to answer.

## Length

21.9 s, under the 30 s mark. **The further phase tried was a third storey of holes.** With Fire
always last (he alone reaches a cage) the rule allows only two orders before him: Earth climbs
Water and Water climbs Fire, or Water climbs Earth and Earth climbs Fire. The two storeys use one
each, so a third storey could only repeat one of them, which is the padding review item 8 rejects.
Every second of the 21.9 is a climb, a carry or a ride, and the only walking is between the pools.

## Novelty

`node tools/novelty.mjs underfoot`: **PASS (invented)** on `every-ladder-stays-below` (coined here),
with `wader-is-the-ladder` (new at three players) and `twist-order`. It warns that the core tag
shares the words *every* and *ladder* with Changing of the Guard
(`holder-ladder-and-lighter-at-every-gate`). That level is about who holds each gate open while who
climbs; this one has no gates. Here the liquids decide who can be a ladder, ladders are always left
below, and a rescue machine keyed to two elements fixes the order, which inverts between storeys.

## Kinship with the campaign

Nearest: **Lend a Hand** (`t03_lend_a_hand`), "a human ladder up the cliff, then an elevator for
whoever stayed below". The actions are the tutorial's: climb a partner, then a lift for the last
one. What a player does here that they do not do there is *work out the order*. In Lend a Hand
anyone can be the ladder and anyone can take the elevator. Here the pool under each hole names the
ladder, the cage names its rider (Fire) and its weight (Earth), and the same rules give opposite
orders on the two storeys. Also related: **Undercurrent** (carrying each other through your own
pools) and **Ballast** (who is heavy enough for a rope).

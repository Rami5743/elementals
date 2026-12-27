# Near and Far

**Introduces:** one stone, one slope and three keys, each of which only one kind of throw can reach.
Earth pushes the stone off the quarry. With Fire standing on the one-tile lava lip at the foot of
the slope it stops against him and, when he steps off, drops *short* through the key hung in the
slot. With nobody on the lip it flies *long* over the slot, onto the far slope, over the key there
and on down the drop. And only Water, standing in the pool at the foot of the far slope, can stop a
long throw on the last key. The key on the far slope is Water's own road to that pool, so the first
long throw is the one nobody can catch: the stone has to go short, then long and be let go, then
long again into Water's keeping. Air brings it back up the crags between throws.

Group: Fire + Water + Earth + Air. Motor: on, one kind of moment (Air's climb up the crags with the
stone on her head, done twice), no timed windows at all. Solution 28.8 s, par 60 s.

## The machine

- **The quarry and the slope.** The stone starts on the quarry floor (rows 1-2, two tiles high).
  The crest (x 12-13) is a two-tile wooden hatch; beyond it a three-tile slope runs down to the
  **lava lip** (17,6), with a stepped roof two tiles over the slope and lip. Nobody but Fire can
  stand on the lip; Earth and Air who try to jump it from the slope hit the low roof and land in the
  lava (both scripted as shortcuts, below).
- **Short:** a body on the lip stops the rolling stone on the last slope cell. Released from rest
  there, it crosses the lip slowly and drops nearly straight down the **slot** (x 18-20), through
  **key_short** (a heavy plate hung in the slot, latches **gate 3**), onto the wooden **shelf** in
  the hall (row 17). The sign in the hall says it plainly: *someone on the lava lip: it drops;
  nobody: it flies.*
- **Long:** with nobody on the lip it reaches full speed, flies over the slot and lands on the top
  of the **far slope** (four slope cells, x 21-24). It rolls over **key_long** (heavy plate over
  the third cell, latches **gate 1**), over the pool at the foot (x 25) and straight down the
  **drop** (x 26) onto a belt in a one-tile crawl that carries it left onto the shelf.
- **The catch:** a rolling stone stops in the cell just uphill of the first body in its path.
  Water standing in her pool (25,15) parks it on the last slope cell, over **key_catch** (holds
  **gate 2** while the stone sits there). Nobody else can stand in the pool.
- **A gale over the top two cells of the far slope** (strength 2.7, which never moves stones):
  nobody can stand where the long throw lands or on the top cell, so the stone can never be parked
  on flat ground or land on a head. Anywhere lower, it parks on a slope cell and rolls on when the
  body moves.
- **The crags** (x 10-13): wooden one-way ledges three tiles apart, alternating sides, from the
  bottom ledge (row 17, joined to the shelf by a walkway) up to the hatch on the crest. Only Air
  jumps three tiles; the stone on her head passes up through one-way ledges.
- **Gate 1** (x 30, latched) is the only way into Water's alcove: three water steps (only Water
  stands on them) up to the deck beside the drop. **Gates 2 and 3** stand in series in front of the
  exit room. **The loop lift** in the corner is the way back up to the quarry for anyone without
  the stone (its alcove is one tile high, so a stone on a head is scraped off; and nobody can reach
  the hall floor wearing the stone at all: the shelf, walkway and crags are joined above it with no
  open edge, and dropping through a one-way ledge leaves the stone on the ledge).

## The intended solution

1. Fire walks down the slope onto the lava lip. Earth pushes the stone over the crest: it rolls
   down and stops against Fire. Fire steps off forward into the slot; the stone follows him
   slowly, drops through key_short (**gate 3 latches**) and lands on the shelf. Fire walks off the
   shelf along the walkway and drops down through the bottom ledge into the hall.
2. Air, in the hall, jumps up through the shelf right under the stone and lands on the shelf with
   it on her head. She walks along the walkway to the crags and climbs them: four jumps of three
   tiles, the last one straight up through the hatch. She presses Down: she drops back into the
   crags and the stone stays on the hatch, on the crest.
3. Earth pushes it over the crest again. Nobody is on the lip now: it flies long, rolls over
   key_long (**gate 1 latches**), over the empty pool and down the drop; the belt brings it back to
   the shelf.
4. Water walks through gate 1, up her water steps to the deck and hops over the drop into her pool.
   Meanwhile Air takes the stone off the shelf again and carries it up to the hatch.
5. Earth pushes it a third time. It flies long and parks against Water on key_catch: **gate 2
   opens**, and with gate 3 already latched the exit room is open.
6. Earth drops through the hatch and down the crag ledges; Fire, Earth and Air go home through the
   gates. Water holds the stone until they are in, then hops back over the drop to her own door on
   the deck. The stone rolls on down the drop and gate 2 shuts behind people already home.

The two first throws can be made in either order: long-and-let-go first (with Fire out of the way)
works as well. The last throw has to be the long one Water catches, and it can only come after the
long one nobody caught.

## Why each player is needed

- **Earth** is the only one who can push a boulder, so every throw is his, three times.
- **Fire** is the only one who can stand on the lava lip, and the lip is the only place a body
  makes the stone drop short. Without him the stone can only fly long and key_short is never
  reached.
- **Air** is the only one who jumps three tiles, so she is the only one who can take the stone off
  the shelf (it is three tiles above the hall floor) and the only one who can climb the crags with
  it. Without her the stone never comes back up after its first throw.
- **Water** is the only one who can stand in her pool, the only place where a body parks the long
  throw on key_catch, and the only one who can climb the water steps to get there.

`check` confirms each is essential: the level cannot be finished while any one of them waits in
their door.

## The insight

Who stands where is the whole difference between three throws of the same stone. And the first
long throw has to be let go: it is the throw that opens Water's road, so she cannot already be
standing in the pool when it goes by, and the catch needs a second long throw.

## The bar (from `references/difficulty.md`)

- **Size:** 28.8 s.
- **Dependent steps, three map states:** brake, short throw (gate 3), carry, long throw (gate 1),
  Water's road, carry, long throw caught (gate 2), Water lets go last. The map changes after the
  short throw, after the first long throw, and after the catch.
- **Two mechanisms whose interaction is the puzzle:** the brake on the lip decides the landing, the
  landing decides which key is reached, and one of those keys decides whether the catch is even
  possible.
- **Interlock / cost:** every throw sends the stone away and it has to be carried back up the long
  way. Fire, once he steps off the lip, is stranded below and can only come back by the loop lift.
  A catch made before the short throw has to be undone: Water steps out and the stone rolls on down
  the drop and has to be carried back up again.
- **Counter-intuitive step:** letting the first long throw go by on purpose; and Water, who holds
  the exit gate open, has to let go of it last.
- **One resource, several claims:** one stone, three keys, and the stone can be at only one of them.
- **Two plausible wrong plans** (below), each recoverable at the cost of a carry.
- **Order forced, not readable off the map:** the map shows three plates; it does not say that the
  far-slope plate is the catcher's own road.
- **One sentence:** stop it short, let it fly, then catch it.

## Motor

There are **no timed windows** in the level: no door, button, turbine or fuse runs against a
clock, and no two players have to act at the same moment. Fire waits on the lip for as long as he
likes, Water waits in her pool for as long as she likes, and Earth pushes when they are ready.

The precision is **Air's climb with the stone on her head**, one kind of moment done twice (the
limit of two precision moments): four jumps between one-way ledges two tiles wide and three tiles
apart, against her 3.75-tile jump (0.75 tile of margin). It is retried in place in the default
mode: a missed jump lands her on the ledge below with the stone still on her head, and a short jump
under a ledge pushes the stone up through it and leaves it lying on that ledge, where a full jump
from underneath takes it back (both proved in recovery.mjs). Nothing in the climb can kill.

## Likely failures and how players recover

Proved by `node levels/near_and_far/recovery.mjs` (eight cases, each wins with nobody dead).

- **Throw it long and catch it first** (the obvious plan: the plate at the foot of the far slope
  looks like the goal). Gate 1 has to be opened by a long throw nobody catches first, and then a
  caught throw opens gate 2 but gate 3 is still shut. Water steps out, the stone rolls on down the
  drop to the shelf, Fire rides the lift back up to the lip, and the short throw and a last caught
  throw follow. Cost: two extra carries. (Recovery case "the wasted catch".)
- **Push before Fire has moved:** he starts on the quarry floor beside the stone, so it simply
  stops against him there; once he goes down to the lip it is the short throw, and if he goes away
  down the hatch instead it is the long one, which is a legal first throw (gate 1).
- **Fire dawdles on the shelf** under the slot: the stone lands on his head. He carries it off
  along the walkway and drops through the bottom ledge, which leaves it on that ledge; Air takes it
  from below.
- **Air presses Down on a crag ledge** with the stone: it stays on the ledge; she jumps up under it
  from the ledge below and takes it again. **Air jumps short:** the stone is left on the ledge
  above; same recovery.
- **Water waits on the far slope instead of in the pool:** the stone parks one cell too high, off
  the plate; she steps down into the pool and it rolls down onto the plate against her.
- **Water walks up into the gale:** it lifts her off the slope; she drifts back down to the deck.
- **Water hops short over the drop:** the belt carries her to the shelf; she goes round through
  gate 1 and up her steps again.
- **Earth drops through the hatch too early:** he rides the loop lift back up to the quarry.
- The lava lip is the one lethal tile anybody but Fire has a reason to go near; it sits at the end
  of a slope under a two-tile roof, in plain view.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`); `check` reports each one failing, for the reason given.

- **Skip the short throw** (long and let go, then long into Water's keeping): gate 3 never opens;
  "level not completed".
- **Earth walks down to the lip to brake it himself:** the lip is lava; "earth died".
- **Air glides off the slope over the lip to reach the slot or the far side:** the stepped roof
  caps her jump and she drops into the lava; "air died". With the far side out of reach, nobody but
  Water ever stands on the far slope, and nobody but Earth (who cannot get there) could hold a
  heavy plate.
- **Earth on key_short or key_long / key_catch:** unreachable. The slot is reached only over the
  lava lip; the far side only up Water's water steps (others die on them) or by the drop, whose
  belt runs left faster than anyone walks, in a crawl too low to jump.
- **Somebody else stopping the stone short or catching it long:** the lip is lava (Fire only), the
  pool is water (Water only), and there is no standing place past the pool, where a body would
  park the stone afloat on the pool: the drop starts right at the pool's edge.
- **Riding the lift with the stone:** its alcove is one tile high and scrapes a hat off; in any
  case nobody reaches the hall floor wearing the stone (the shelf, walkway and crags are joined
  above it, and dropping through a one-way ledge leaves the stone on the ledge).
- **Head-held gates (the `?` note on gate 2):** gate 2 only opens while the stone lies on key_catch,
  which is already the final state, and gate 3 (latched by the short throw) stands in series with
  it. Gate 1 and gate 3 latch, so holding them skips nothing.
- **Water carrying Fire up her steps on her head:** possible, and harmless: Fire cannot stand in the
  gale, parks the stone on a slope cell anywhere lower, and cannot stand in the pool.

## Length

28.8 s, under the 30 s mark. Further phases tried: (1) an opening where the stone starts parked on
the catch plate against Water, holding open a gate on Fire's road to the lip, so Water has to let
it go only after Fire is through. It was not real puzzle, because Air can carry Fire up the crags
on her head and bypass the gate entirely, and the only blocks for that (a liquid ceiling that kills
a rider) turn a shortcut into a death. (2) A fourth throw to park the stone on a plate back in the
quarry: that phase was only a third identical climb, i.e. padding.

## Kinship with the campaign

- **Brake** (`l70_brake`, 2 players) is the nearest campaign level: a partner stands on the slope
  so the stone stops against them, then gets out of its way so it rolls on slowly onto a lift. Here
  the brake is one of three outcomes of the same push, the release drops the stone into a slot
  key, and what the level is about is which key each throw reaches and in what order.
- **Avalanche** (`l75_avalanche`, 4 players) has a boulder down a long slope with someone running
  ahead of it; nobody races the stone here, and it is thrown, not ridden.
- **Bucket Brigade** (`l29_bucket_brigade`, 4 players) passes a crate through each element's
  liquid; here the stone does not travel through liquids, it is thrown three times from the same
  place and only Air carries it.
- In this repo, the brake-sets-the-throw idea comes from **Long Drop** (3p) and **Long and Short**
  (2p, which also throws long first to open a road, for the brake there). New here: a third landing
  that only the catcher's body makes, the catcher's road opened by the throw she cannot catch, and
  four roles. The nearest 4-player level, **Catch Basin**, also sends a stone past every catcher
  first; there the thrown-away stone floats in a sump as a key, here the uncaught throw is a key only
  in passing and comes back by the belt to be thrown again.

# Fire Escape

**Introduces:** a trapdoor that opens only for Earth with a rider on his head (a heavy plate on it
and a light plate hung a body higher, both required), so the heavy player can never go down
without a passenger and the light one never without him.

Three players: Fire + Water + Earth. Motor challenge: off. Solution 26.3 s, par 55 s.

## The intended solution

1. **Water** walks her crawl (a one-tile tunnel floored with water, which only she can walk) and
   drops three tiles into the pit. The whole pit floor is the freeze pad: the lake upstairs is ice
   for as long as she is down there. She cannot climb back out.
2. **Earth** and **Fire** climb the two one-way ledges of the west hall and cross the frozen lake
   one at a time (it lies under a one-tile roof: nobody rides anybody over it, nobody jumps it).
3. On the bank, which is three tiles high, **Fire climbs onto Earth's head**.
4. Earth walks onto the trapdoor. His feet hold the heavy plate on it, Fire's body holds the light
   plate hung one body higher, and the trapdoor opens: both fall into the lower hall, and Earth
   lands on the heavy **key**, which opens **the gate** at the end of the lava tunnel.
5. **Fire walks back west through the gate** (the gate looks like the way out of the tunnel, and
   it is) and wades the lava to the pit.
6. Water climbs onto Fire's head; he wades back out through the gate with her and she hops off.
7. Earth steps off the key. The gate shuts behind the pair, and the gale in the shaft at the east
   end starts: it blows only while the key and the pit are both empty (the sign says so).
8. **Earth climbs onto Fire's head**: a gale lifts Fire or Water with Earth aboard, never Earth on
   his own. Fire carries him up to the exits room; Water rides the gale up on her own, taking her
   gem over the key on the way.

Gems: Fire's hangs high in the pit (a jump while he waits for Water), Earth's under the bank's
roof (a jump while he waits for his rider), Water's over the key in the lower hall.

## Why each player is needed

- **Water**: the only one who can walk the crawl, and the only one who can freeze the lake. Without
  the ice neither Earth nor Fire reaches the bank.
- **Earth**: the only body heavy enough for the trapdoor's floor plate, and the only key for the
  gate. Without him nobody goes down at all.
- **Fire**: the rider the trapdoor needs (Earth alone opens nothing, measured: not a pixel in
  twenty seconds of jumping on it), and the only one who can wade the lava to fetch Water. Then
  the carrier who takes Earth up the gale.

`check` confirms the level cannot be finished while any one of them waits in their door.

## The insight

The trapdoor is not a hazard for Earth to avoid; it is the way down, and it takes two. Fire does
not cross the lake to wait for Water to come out: he goes down on Earth's head, and the exit gate
Earth's landing opens is his road *back in* to her. On the way home the roles reverse: Fire went
down on Earth, Earth comes up on Fire.

## Likely failures and how players recover

`node levels/fire_escape/recovery.mjs` plays four of these and wins each with nobody dead.

- **Earth tries the trapdoor alone** (walking on, jumping on it): it never opens. Fire climbs on
  and they go down. (recovery case 1)
- **Earth steps off the key while Fire is in the pit**: the gate shuts with the pair behind it, and
  the gale stays still because the pit is not empty. He steps back on and they come out.
  (recovery case 2)
- **Fire tries the gale before fetching Water**: it does not blow while anybody is in the pit, so
  the party cannot go home and leave her there. He walks back and fetches her. (recovery case 3)
- **Water tries to carry Fire down her crawl**: it is one tile high; he is scraped off at its mouth
  and lands on the hall floor, and she goes down alone. (recovery case 4)
- **Fire and Earth wait on the bank for Water to come back over the ice**: she cannot. The two
  plates over the trapdoor (one on its floor, one hung at head height) are the hint.
- **Water leaves the pit some other way**: if she jumps from Fire's head back into her crawl and
  walks west, the lake thaws ten seconds later, but by then everybody else is below it and nobody
  needs it; she walks back down and it freezes again. Nothing is lost.
- Deaths: the liquids are the only hazards. The lake before it freezes and the crawl's water are
  at the start (a few seconds lost). The one late death is Water walking off Fire's head in the
  lava tunnel on purpose; the pit has a checkpoint for the game's checkpoint mode.

No state is unwinnable: the lake is ice while Water is in the pit (and for ten seconds after), nobody can leave the
lower hall by the gale while the gate is held or the pit is occupied, and every door reopens when
its key is pressed again.

## Shortcuts that were closed

Each is a script in `shortcuts` in solution.mjs, and `check` fails if one finishes:

- **Earth drops through the trapdoor alone and Fire jumps in after him.** It needs both plates; a
  jumping Earth never presses both at once. Fails: Fire never falls (it never opened).
- **Water jumps the lava herself once the gate is open.** Four tiles of lava under a two-tile roof:
  a hop under that roof carries well under two. Fails: Water dies in the lava.
- **Earth climbs the gale on his own feet.** A 2.7 gale never lifts Earth alone. Fails: Earth never
  rises.

Closed by the layout, and argued here:

- **Riders over the lake.** It lies under a one-tile roof, so Water cannot ferry Fire or Earth over
  the liquid lake and skip the freeze, and Fire cannot ride Earth across it.
- **The gate held open with a head** (`check`'s ? note): it skips nothing. The gate is only ever
  needed by Fire going in and by Fire carrying Water out; whoever stands under it is not carrying
  her, and the gale cannot start while anybody is in the pit.
- **Earth into the pit.** He cannot walk the water crawl, and nobody can carry him down it (one
  tile high).
- **A way down for Fire without Earth.** The exits room above the gale is reached only by the gale;
  the bank's roof is rock; the lower hall's only entrances are the trapdoor and the gate.
- **Boosts out of the pit.** Its roof is solid rock under the lake; the crawl's mouth is the only
  opening, and it leads back west, not out.

## Length

26.3 s, under the 30 s mark. The phases are: Water down and the freeze; the crossing and the loaded
trapdoor; Fire back through the gate for Water; the gale home with Earth as the passenger. The
gale-home phase was added beyond the core and is real puzzle (the key that holds the gate is the
key that stills the gale, and Earth only rises on someone's head).

Further phases tried and dropped:

- **A boulder as a second key**, ridden down the trapdoor (it counts as heavy feet, a rider on it
  as the head) so that it, not Earth, holds the gate. With Water in the pit there is only one rider
  on the bank, so only one heavy thing can ever go down: the stone either replaces Earth's ride
  (the same puzzle with a stone) or strands whichever heavy body is left on the bank, a soft-lock.
  It added a dead end, not a decision.
- **Earth's door across a lava strip**, so Fire ferries him home as well. That is the rescue's
  carry again, walked a second time: padding, not puzzle.

## Novelty

`node tools/novelty.mjs fire_escape`: **PASS (invented)**, `trapdoor-opens-only-under-a-loaded-earth`
and `gale-waits-for-the-pit-and-the-key` are new, and `bridge-maker-stranded-below` had not been
used at three players. The tool flags shared words in the core tag with Kissing Gate, Back of the
Queue, Understudy, Sky Key and Borrowed Wind. The nearest in action is **Kissing Gate**, where a
light partner passes a heavy gate only on Earth's head. There the gate opens for Earth alone and
passengers are optional, one per trip, and the puzzle is the carrier's trips home. Here the
trapdoor refuses Earth unless he carries someone, and the puzzle is what the ride leads to: the
backwards walk through the exit gate to a partner stranded by her own freeze, then the reversed
ride home. Back of the Queue's trapdoors are held open by partners on plates beside them; nothing
here is held for anyone.

## Kinship with the campaign

The nearest campaign level is **Undercurrent** (l25), where Fire and Water carry each other
through their pools, there and back, while Earth walks the floor above. Fire carrying Water
through lava is one move here, made once. The level is about the descent: the only way down to her
is a trapdoor that takes only a loaded Earth, and Earth's landing is the key that lets Fire in.
**Hoist** (l72) also lifts Earth with a gale and a boulder holds its plate. Here Earth rises on a
partner's head, and the plate he held has to be let go for the gale to blow at all.

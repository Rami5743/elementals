# Turnout

**Introduces:** an airlock whose two doors are trapdoors a whole journey apart, on one key, one of
them inverted. Everyone has to drop out of Water's box (open only while nobody holds the key) and
later through the far gate (open only while somebody does). The key starts with Fire at home and
has to be handed to Earth, below the far gate.

Fire, Water, Earth. Motor challenge off: no jump anywhere on the way (the only jump is Fire's gem
in the exit room, up a single tile), nothing opens on a clock, and every door is held by somebody
standing on something for as long as it is needed.

## The map

- **Home** (top left). Fire's **seat** at the far west end is a plate over a single lava tile, so
  only Fire can sit on it. A one-tile-high tunnel leads east and ends in a drop into the box.
- **The box** (under the tunnel's end). Two tiles high. At its west end Water's **freeze pad**
  stands over a water tile, so only Water can stand on it. A two-tile **hatch** (a wide door) in
  its floor is the only way out, down into the hub.
- **The hub.** A door, **S1**, opens while Water is on her pad, in front of the **pool**: three tiles
  of water in a one-tile-high tunnel. The pool freezes while Water is on the pad and stays frozen
  for two seconds after she leaves it. The tunnel drops into the far hall. A grating in the hub
  floor is the top of **Water's crawl**, a flooded one-tile tunnel to the far hall that only she
  survives. At the east end of the hub an always-on **updraft** (strength 2.7) rises to a roof
  corridor that drops back into home. It lifts Fire and Water, never Earth. It is the way home
  after a mistake.
- **The far hall.** A two-tile **gate** (a wide door) in its floor, over the **exit room**. The
  **heavy plate** is in the exit room, beside Earth's door.
- **Wiring.** The seat and the heavy plate are the two keys of both trapdoors. The gate opens while
  **either** key is held; the hatch is inverted, and opens only while **neither** is. The two are
  never open together.

## The intended solution

1. **Earth and Water** walk the tunnel and drop into the box. Nobody holds a key yet, so the hatch
   is open: Earth walks onto it and drops into the hub (his gem is at the hub's dead west end), and
   waits at S1. Water stays in the box beside her pad.
2. **Fire sits down.** The gate opens; the hatch shuts under the box. *Second state of the map.*
3. **Water steps onto her pad.** The pool freezes and S1 opens.
4. **Earth** crosses the ice, drops into the far hall, walks onto the open gate, drops into the exit
   room and steps onto the heavy plate. Now both keys are held.
5. **Fire gets up** and walks the tunnel into the box. Earth's plate keeps the gate open, so the
   hatch stays shut under Fire. *Third state: the key has changed hands.*
6. **Earth lets go.** The hatch opens and Fire drops into the hub. He crosses the ice (Water is
   still on her pad) and stands on the shut gate.
7. **Earth holds on again.** The gate opens under Fire; he drops, and takes his gem in the corner
   of the exit room on the way to his door.
8. **Water** leaves her pad (the ice thaws behind nobody) and stands on the shut hatch.
9. **Earth lets go.** Water drops into the hub, goes down her crawl into the far hall, takes her gem
   at its east end and stands on the shut gate.
10. **Earth holds on.** The gate opens under Water. Everyone goes home, Earth last, one step from
    the plate.

Solved in 23.4 s; par is 50 s (twice the solution, rounded up to the next 5 s).

**Length.** It is under 30 s. The further phase tried was a second pool between home and the box
on the same pad, inverted, so that it was ice only while Water was *off* her pad. That turned the
pad into a set of points: the walkers had to be fetched over in alternation, with four throws of the
points instead of one. It worked (25.9 s with the gems), but it is the campaign's **Tidewater**,
"one freeze pad, two pools, and they take turns", so the move it asked of the players was a
campaign level's move. It was taken out. A second box on the way (a third trapdoor) would only have
repeated the same let-go-and-hold beat, which is padding.

## Why each player is needed

- **Fire** is the only one who can sit on the seat, the only key there is at home. Without him the
  gate never opens for the first one down, and nobody can ever be below it to hold it.
- **Water** is the only one who can stand on the pad, so the only one who can make the ice. Fire
  and Earth die in the pool otherwise. She is also the only one with a way out of the hub that
  isn't the pool.
- **Earth** is the only one heavy enough for the plate under the gate, the far key. Fire cannot
  hold a heavy plate, and two light players on it still weigh one light player.

`check` confirms that the level cannot be finished with any one of them waiting in their door from
the start.

## The insight

The two trapdoors are one airlock: whoever holds the key opens the far one and shuts the near one.
Every traveller needs the key **let go** to get out of the box and **held** to get through the
gate, one traveller at a time. So the first one through has to pass the box *before* anybody sits
down and the gate *while* Fire sits. After that, the keeper is the one below the gate, and his job
is to let go of the gate he was sent to hold, every time someone is waiting in the box.

One sentence: *the seat opens the far trapdoor and shuts the box, so Earth goes through the box
before Fire sits and through the gate while he sits, and from then on lets go for the box and
holds on for the gate.*

The difficulty bar, answered:

- **Dependent steps:** the ten above, each impossible earlier. Three states of the map: nobody
  holding (the box open), Fire holding from home, Earth holding from below.
- **Two mechanisms that interact:** the airlock key and Water's ice. The ice needs Water on the pad
  inside the first chamber until the last walker is over it, so she can't come out with Fire, and
  costs the keeper one more let-go-and-hold of his own.
- **Interlock:** sitting down shuts the box on whoever is in it. Taking the plate traps Fire, and
  later Water, until it is let go. Letting go shuts the gate on whoever is above it.
- **Counter-intuitive:** Earth has to go through the box before the person he needs (Fire on his
  seat) has sat down. Later he has to give up the gate he walked all that way to hold.
- **One resource, several claims:** the single key, wanted held for the gate and let go for the
  box, by three travellers in turn.
- **Order forced and not on the map:** the map shows two trapdoors in different rooms, not that they
  are one airlock. Who goes first, when Fire sits, and when Water leaves all follow from it.

## Likely failures and how players recover

Every drop is one way, so the way back is the updraft. `recovery.mjs` plays each of these and wins.

- **Everyone goes together** and nobody sits down. They pile up at the gate and nothing opens it.
  Fire walks back to the hub's east end, rides the updraft to the roof corridor, drops home and
  sits. (Shortcut script 1 proves the gate never opens without him.)
- **Fire sits down first.** Earth lands on a shut hatch in the box. Fire stands up, Earth drops,
  Fire sits again.
- **Fire gets up too soon,** before Earth is through the gate. It shuts in front of Earth. Fire sits
  down again.
- **Water drops out of the box** with Earth. Nobody can make the ice. She rides the updraft home and
  comes back through the tunnel to her pad.
- **Earth keeps the plate down** while Fire waits in the box. Nothing happens until he steps off.
  (Shortcut script 2.)
- **Water steps off her pad while someone is on the ice.** It holds for two seconds, longer than the
  three-tile pool takes to cross at Earth's pace (under a second), and S1 shuts at once, so nobody
  else steps onto ice that is about to go.

## Shortcuts that were closed

- **Nobody stays home** (scripted): without the seat the gate opens only from the plate, which is
  below it. Fails with Earth waiting on the shut gate for good.
- **Earth never lets go** (scripted): the hatch can only open while neither key is held, so Fire is
  boxed in. Fails with Fire waiting on the shut hatch.
- **Holding a trapdoor with a head:** both trapdoors are wide doors. A wide door shoves whoever is
  in its way out of its far end and shuts, so `check` lists neither as holdable.
- **S1 held with a head** (the one `?` note): it only keeps the doorway open after the ice has
  gone, onto water. Skips nothing: the pool is the barrier, not the door.
- **Jumping or riding a head through the tunnels:** every tunnel is one tile high. Nobody can jump
  in one or ride a head through it, and the pool is three tiles.
- **Climbing back up a drop:** the box's way in is three tiles above its floor, in a one-tile shaft.
  The hub is four tiles below the hatch. The far hall is three below the pool tunnel.
- **Using the roof corridor downward:** its drop into home is four tiles up. Fire on Earth's head
  reaches 3.6. Only a stack of three can get the top player in. Fire and Water there are blown
  back up by the draught. Earth on top of the other two could get in and drop down the shaft into
  the hub, which is no shortcut at all: it is where the tunnel and the open box take him at the
  start anyway.
- **A light player standing in for Earth on the plate:** a heavy plate reads the heaviest single
  body.

## Kinship with the campaign

- **Tidewater** (`l40_tidewater`) is the nearest in ingredients: a freeze pad, a pool, and a heavy
  plate in a far room. Its idea, one pad and two pools that take turns, was the phase taken out of
  this level (see *Length*). What is left of the pad here is a plain freeze bridge. The puzzle is
  the airlock: two trapdoors on one key, and the key handed from home to below the far one.
- **Portcullis** (`l56_portcullis`) also has gates held from far away. There, though, somebody keeps
  each gate from shutting. Here the gate's keeper also shuts the way out of the box every time he
  holds it.
- Nearest in this repo: **Hearthrug** (`hearthrug`), where Fire works an airlock of two doors from a
  lava rug and is relieved by a stone that can fall only once he has let go. There the airlock is
  one doorway worked by one keeper, and the relief is an object. Here the two doors are trapdoors
  in different rooms with the pool between them. The relief is Earth, who has to get through the
  box before Fire sits and through the gate while he sits, and then keeps the airlock from below
  for everyone else.

The novelty check says `PASS (invented)` for `airlock-doors-a-pool-apart`.

## Design history

A first draft, *Tally*, built on the seesaw adding up bodies (two light players balance Earth,
only the stone outweighs him), was dropped before any JSON. On a plank nobody can board the far pan
without tipping the near one, and a balance alone cannot raise three people in turn. The second
draft was the points switch above. It was kept until the catalogue showed Tidewater.

## Review checklist, answered

1. *A campaign level's idea?* The Tidewater phase was removed for exactly this. The trapdoor airlock
   is in no campaign level.
2. *One barrier per element?* The pool is the only element barrier. The seat, the pad and the
   heavy plate are keys.
3. *Order forced?* There is no object to stand in for. Two travellers can share a drop only where
   it changes nothing: Fire and Water can't leave the box together, because S1 shuts the moment
   Water leaves her pad and Fire still needs the ice. They may share the gate, which saves Earth one
   hold and skips no idea. There are no lifts.
4. *An invisible rule?* The wiring is told by the signs: "The seat opens the far trapdoor, shuts the
   box." and, beside the plate, "This plate works like the seat."
5. *A physics quirk?* None. Doors, plates, a freeze pad, an updraft.
6. *Interchangeable roles?* No: lava seat (Fire), freeze pad over water (Water), heavy plate (Earth).
7. *Bookkeeping?* Two trapdoors and one key.
8. *Padding?* The walking is the shortest route between the rooms. The time is the airlock's turns.
9. *A demanding ending?* No motor beat anywhere.
10. *A gem for each player?* Yes: Earth's at the hub's dead end, Water's past the gate, Fire's in
    the corner of the exit room. All are off the path, and all are proven by `tools/gem-spots.mjs`
    or by `check`.
11. *A campaign name?* No (`tools/audit.mjs --fast`: ok).
12. *A gate held with a head?* Both trapdoors are wide. S1 is answered above.
13. *A rider where only the carrier should go?* Every tunnel is one tile high.
14. *A plate on a one-way ledge?* None.
15. *Too long or abstract?* 23 s, one idea.
16. *Nothing to do but the solution?* Three tempting wrong plans, each recovered in `recovery.mjs`.

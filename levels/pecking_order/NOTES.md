# Pecking Order

**Introduces:** a lift that waits under each hatch for its owner to step off the top of the tower.
The only way up is a one-wide loop lift. While anyone rides it, it stops under every shut hatch,
and only whoever is on top of the tower is then level with the ledge beside it. Each hatch latches
open when its owner steps off there into a pocket of their own element. Fire owns the lowest hatch
and is also the only head the ice at the very top melts for, so he has to be dealt off first and
ride on top last: the first ride can never be the last. (New idea keys:
`lift-waits-under-each-hatch-for-its-owner-on-top`, `the-melter-is-needed-first-and-last`.)

Fire + Water + Air. Motor challenge off: nothing is timed, and every jump is a hop onto a head or
off a ledge. Solution 33.1 s, par 70 s.

## The map

- **The hall** (floor row 20), the start, x=1–19. Two signs: *Only the one on top can step off.*
  and *With anyone aboard, the lift waits under a shut hatch.*
- **The shaft** (x=19), one tile wide, from the hall to the loft. The **loop lift** in it is one
  tile wide, runs between the hall floor (a notch at row 20) and the loft floor (row 4), waits
  300 ticks at each end, and starts at the top. Beside the notch is a one-tile **refuge** (20,20).
- Up the shaft, four stops, each with a **dry ledge** on the left (x=17–18, one tile high) where
  anyone can step off and nothing happens:
  - **the first hatch** (row 14). On the right, a dry step (x=20) and **Fire's lava pocket** (x=21)
    with a plate over it, which latches the hatch open;
  - **the middle hatch** (row 11), the same with **Water's water pocket**;
  - **the top hatch** (row 8), the same with **Air's void-mist pocket**;
  - **the ice** (row 5), the one element barrier in the level. Only Fire's head meeting it from
    below melts it. It has only the dry ledge.
- **The loft** (rows 1–3), sealed except by the shaft: the three exits, and each player's gem one
  jump up (Air's at x=28, Water's over her exit at x=34, Fire's in the far corner at x=38).

## The rules the level is built on (measured)

- A loaded lift stops under anything solid its load meets, and waits there while it stays shut.
  An **empty lift runs straight through a shut hatch, and through the ice**.
- In a one-wide shaft, only the **top** of a tower meets what is above it, and only the top is
  level with a ledge beside it. Bodies are 30 px in 32 px rows, so the second body's head is 2 px
  into the top's row, and the rock beside the shaft stops it walking sideways. Nobody in the
  middle of a tower can step off; whoever steps off the top lets the lift carry the rest up to the
  hatch again.
- A plate over a pocket is held only by that pocket's owner, standing on the surface of their own
  liquid. Anyone else stepping into the pocket dies, but there is always a dry step before it and
  a dry ledge opposite.

## The intended solution

1. The lift comes down and waits. **Air boards first, Water climbs onto her, Fire onto Water**: a
   tower of Air, Water, Fire from the bottom.
2. It stops under the first hatch. **Fire steps off the top into his lava**: the first hatch
   latches open, and the lift carries Air and Water up without him.
3. It stops under the middle hatch. **Water steps off into her water**: open, and Air rides on alone.
4. It stops under the top hatch. **Air steps off into her mist**: open. Now the lift is empty, and
   it runs up through the ice to the loft, leaving everybody behind.
5. Everyone walks back out to the shaft and **drops down it** to the hall.
6. The lift comes back down. **Water boards, Air climbs onto her, Fire goes on top.** Every hatch
   is open now; the tower rises until **Fire's head meets the ice**, melts it, and rides on into
   the loft.
7. Everyone steps off into the loft, jumps for their gem and goes home.

## Why each player is needed

- **Fire** owns the first hatch (only he can stand in lava) and is the only head the ice melts
  for. Without him the shaft never opens past row 14.
- **Water** owns the middle hatch: nobody else can stand in her water.
- **Air** owns the top hatch: nobody else can stand in the mist.

`check` confirms each one is necessary: the level can't be finished while any of them waits at
their exit. Water and Air are alike in kind (each opens one hatch). What differs is where their
hatches are, and that sets their places in the first tower. Fire is the one with two claims on him.

## The insight

The top of the tower is the only one who ever gets off. So the first tower has to be built
**upside down from the order of the hatches**: whoever opens the lowest hatch goes on top.
Then the twist. Fire is needed at the first hatch **and** at the ice, and once he steps off at
row 14 the tower goes on without him. So the first ride, however well it is built, can only open
the hatches. The empty lift then runs away through the ice, and everyone has to come back down
for a second ride with Fire on top. The player everyone wants at the top is the first to get off.
The one whose hatch is highest (Air) rides at the bottom.

Against the bar in `references/difficulty.md`:

- **Steps and states:** three climbs in a fixed order, three step-offs, the empty lift running
  away, three drops, a rebuilt tower, the ice. The shaft is a different place after each hatch
  opens and again after the ice.
- **Two mechanisms:** the lift (waits loaded, runs through empty) and the tower (only the top meets
  or leaves anything). The hatches turn the order of the tower into the order of the shaft.
- **Interlock:** whoever opens a hatch is left below it, and the lift goes on without them.
  Opening the top hatch empties the lift, and it runs off through the ice with nobody aboard.
- **Counter-intuitive:** Fire, needed at the very top, gets off first; Air, whose hatch is
  highest, is the bottom of the tower.
- **One resource, two claims:** Fire (the lowest hatch, the ice) and the top of the tower.
- **The order is forced, not readable:** the ledges are at fixed heights and only the top reaches
  them. The tower that opens all three hatches in one ride is exactly Air, Water, Fire from the
  bottom. Nothing on the map says Fire is needed twice until you count.

## Likely failures and how players recover

Nothing in the shaft can be lost. A hatch, once open, stays open. Whoever is on top of a stopped
tower can always step off onto the dry ledge on the left. Whoever has stepped off drops back down
the shaft once the lift has gone on. And the loop lift always comes back. A mistake costs a ride
(about 16 s), never the level. `recovery.mjs` plays three, each winning with nobody dead:

1. **Air on top of the first tower** (she is the one with a hatch, so why not?). Air, then Water,
   step off onto the dry ledge under the first hatch; Fire opens it. The second ride deals Water
   and Air off at their hatches and carries Fire to the ice; a third takes Water and Air up.
   Won at 49.0 s.
2. **Water steps off to the dry ledge instead of into her pocket.** Air, on top now, can't open
   Water's hatch either, and steps off after her. The second ride is Fire, Air, Water from the
   bottom, and a third takes Water and Air up. Won at 49.4 s.
3. **Fire waits in the notch as the lift comes down.** It comes down onto his head. He steps
   aside into the refuge beside the notch, the lift finishes its trip, waits and leaves, and he
   climbs out. The others let that lift go. Won at 50.1 s.

The plausible wrong plans, each with the reason it fails:

- *Fire on top, so he can melt the ice.* The first hatch stops the tower first, and Fire is the
  only one who can open it. Off he gets, and nobody is left who can melt the ice.
- *One tower that does everything.* Dealt in the order of the hatches (Fire, Water, Air from the
  top), it opens all three, and then the lift is empty and runs off through the ice. A second ride
  is the price; seeing that in advance is what earns the par.
- *Ride alone, one at a time.* Each owner can open their own hatch alone, but it takes four rides
  instead of two, which takes about as long as the par allows.

The deaths available are walking into someone else's pocket. The liquid is in plain view, a dry
step stands in front of it, and nothing ever requires going near another element's pocket. The
second body of a stalled tower used to stand level with the pocket's liquid and die if it pushed
sideways (measured). The pocket now sits one tile out from the shaft, beside rock.

## Shortcuts that were closed

All three are scripted in `solution.mjs` under `shortcuts`, and `check` reports each one failing
for the reason given:

- **Fire's head opens a hatch the way it opens the ice:** no. The hatches answer only to their
  plates. The tower Air, Water, Fire with nobody stepping off waits under the first hatch for good.
- **Somebody else opens Fire's hatch from beside his pocket:** Water on top steps off onto the dry
  step next to the lava and waits. The plate is over the lava, not the step, and the hatch stays
  shut.
- **The middle of the tower steps off into its own pocket:** Fire, second in the tower, pushes
  towards his pocket under the first hatch. The rock beside the shaft holds him (his head is 2 px
  into the top's row), and nothing opens.
- **Boosting up the shaft without the lift:** hatches and ice fill the shaft. A tower or a boost in
  the shaft meets the same hatches the lift does.
- **Holding a hatch with a head:** the hatches latch, so there is nothing to hold. `check` lists
  no "?" notes.
- **Fire melting the ice from its dry ledge:** the ledge is diagonal to the ice, 2 px below it, out
  of touching distance. In a one-high ledge nobody jumps. Reaching that ledge at all means riding
  under the ice, where Fire on top melts it anyway.
- **Pinned under the lift:** someone standing in the notch when the lift comes down was trapped for
  good in the first draft (measured). The refuge beside the notch fixes it (recovery case 3).

## Kinship with the campaign and this repository

- **Totem** (campaign, 3p) builds towers of all three in the right order for gates that read the
  tower standing still. Here the tower rides, and comes apart one body at a time at fixed stops.
  The question isn't which tower opens a gate but who has to get off where.
- **Chimney Sweep** (campaign, 3p) has hatches reached by a passenger on Air's head in fans. There
  the passenger works a switch. Here getting off *is* the switch, and getting off strands you.
- **Hitchhikers** (this repo, 3p) also takes a tower apart from the top, at the stops of a thermal.
  There the stops are where people want to go, and the order of alighting decides the tower. Here
  the stops are hatches that hold the lift until the right person leaves it. The empty lift
  escapes through what the loaded one couldn't pass. And Fire's two claims force a second ride.
  Hitchhikers is one ride and a timing level; this is two rides and no timing.
- `novelty.mjs` notes the core tag shares words with *Crossed Hatches* ("hatch", "first"),
  *Clock Handover* and *Understudy* ("first", "last") and *Plate Spinner* ("lift", "under"). Those
  are word overlaps: none of them has a lift that waits for a particular rider to leave it.

## History

The first draft used a block per element in the shaft (ice, flames, a turbine hatch, ice), each
opened by the right head on top of the tower. That played well but had four element barriers
where the repo allows one, and `tools/audit.mjs` failed it. Only ice and flames answer a head
from below (a torch or turbine needs overlap, and the second body's head is 2 px into the top's
row, so it reached them too). So the hatches became doors latched by pockets on the ledges, and
the ice kept the head-on-top rule for Fire alone.

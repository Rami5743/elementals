# Late Press

**Introduces:** a ferry whose far gate opens only on the weight of a passenger who can never get
off. Earth rides every crossing out and home again as the key, so the two people who have to
cross are carried one at a time, each wound over by the other's clock.

Fire + Water + Earth. Motor challenge on. There are two precise moments, both the same move: the
second press of a ferry clock. Water makes it for the first crossing and Fire for the second. A
missed press costs one ride of the ferry, never the level.

## The layout

- **The ferry**: a two-seat powered lift (speed 1.5) in a tunnel one tile high, crossing a
  thirteen-tile **pit** from the start hall (home, left) to the far station (right). It runs while
  either clock runs and goes home when neither does. It turns back the moment the clock runs out,
  wherever it is. **One clock (255 ticks) takes it 11.9 tiles, 1.1 short of the far stop.** In a
  one-tile tunnel nobody can jump that gap.
- **Water's clock** (a timed button) sits at the end of a three-tile pocket in the start hall's
  left wall. The pocket's floor is water, so only Water can stand at the button. **Fire's clock**
  sits in the same kind of pocket, floored with lava, up a step and a shelf in the far hall.
- **Each pocket's wide door** is wired, inverted, to its own clock. While the clock runs, the door
  slides across the pocket and shoves the presser out of the mouth. The clock can't be kept going
  by pressing again: the button can only be reached once the clock has run out, the ferry has
  given up, and the door slides back.
- **The far station**: a heavy plate hangs over both seats of the ferry at the far stop. It opens
  the **gate**, a wide door two tiles into the passage beyond the stop. Only Earth is heavy. The
  gate is wide so that it shoves anyone standing in it through to the far side instead of
  resting on their head.
- **The pit** has a floor and a stair back up into the start hall, so a fall costs a walk, never
  a life. Its far wall is nine tiles high.
- Exits: Earth's in the start hall, Water's and Fire's in the far hall.

## The intended solution

1. **Fire boards first** and takes the front seat. **Earth** takes the back seat. **Water** goes
   into her pocket.
2. **Water presses.** The pocket door shoves her out. The ferry carries Fire and Earth out over
   the pit and, 4¼ s later, gives up 1.1 tiles short and turns back.
3. **Water presses again** the moment her door slides back. The ferry turns round in the
   tunnel, reaches the far stop and waits there for what is left of the clock. With Earth aboard,
   the plate opens the gate.
4. **Fire gets off** through the gate, climbs the step and the shelf, and goes into his pocket.
   Earth stays aboard.
5. The clock runs out and **the ferry takes Earth home**.
6. **Earth steps off at home**, so that **Water** can take the front seat. Then he takes the
   back seat behind her.
7. **Fire presses**, is shoved out, waits for the ferry to give up, and **presses again**. The
   ferry reaches the far stop and **Water gets off** through the gate.
8. The ferry takes Earth home again. Everyone walks into their exit.

Recorded: 31.4 s, about 1880 ticks. Par is 3900 ticks (65 s): twice the solution, rounded up to
the next 300.

## Why each player is needed

- **Water** is the only one who can stand at the near clock, since its floor is her water. Every
  crossing that starts from home with nobody across is hers to wind, so she can never be on the
  first crossing.
- **Fire** is the only one who can stand at the far clock, which is in lava. The last crossing
  has nobody left at home to wind it, so it is wound from the far bank: Fire has to cross first
  and stay to wind Water over.
- **Earth** is the only heavy player, so he is the only key the far gate has. Nobody gets off at
  the far stop unless he is aboard. He can let anyone off but himself: the moment he leaves the
  plate the gate shuts in front of him. So he rides both crossings out and home, and his exit is
  at the start.

Swap any two roles in your head and the solution breaks: the liquids decide the winders, and the
weight decides the key.

## The insight

The ferry looks broken. It gives up four fifths of the way over every time, and pressing again
and again gets the presser pushed out of the pocket. The insight has two parts:

1. **The clock is restarted, never kept going.** You let the ferry turn back and then press again
   at once, so it comes round from where it has got to.
2. **The key never gets off.** Earth is not a passenger: he is the far gate's key, so he rides
   every trip, and the people he carries get off past him.

Everything else follows. Fire must go first, because otherwise nobody could wind the last
crossing. Water must go last, because she is the only one who can wind the first. And Earth has to
step off at home to let Water board ahead of him: in a one-tile tunnel only the front seat can
get off.

The state of the map changes three times: everyone at home; Fire across with his clock and Water
stranded at home; Water across and Earth alone at home. Each change costs something. Fire's
crossing strands Water at home, since nobody there can wind for her, until Fire winds from the
far side. Earth gives up his seat between crossings (he has to step off so that Water boards
ahead of him). Every crossing ends with the gate shutting behind the passenger as the ferry
takes the key away.

## Timed windows (motor)

Measured with a probe that replays the solution while delaying the second press ten ticks at a
time, until the run stops winning:

- **The second press, from where the pocket door leaves the presser** (just outside the mouth):
  any press from the moment the button is reachable again until **210 ticks (3.5 s)** later still
  brings the ferry to the far stop. A later press leaves it turning back short again.
- **Getting off at the far stop.** The ferry waits there for what is left of the restarted
  clock: 270 ticks after the earliest press, shrinking by one tick for every tick the press is
  late. For any press within **180 ticks (3.0 s)** of the button coming back, the passenger has
  **1.5 s or more** to get through the gate, against the half second it takes from the front
  seat. So the window that matters is 3.0 s from the pocket mouth.
- **From the worst natural place to wait.** A winder might wander off to watch the ferry from the
  dock instead of standing at the mouth. From the dock back to the button is about 80 ticks (six
  tiles and a hop over the hole). That still leaves about **100 ticks (1.7 s)** of the 3.0 s
  window. Fire's worst spot is the foot of the step under his shelf, about 50 ticks from his
  button. Nothing in the level depends on two partners' jumps being synchronised.
- **Mashing is not a shortcut.** A presser who keeps hammering the button while pushing into the
  pocket only makes the earliest possible second press, which is the intended one. The pocket
  door is what makes "keep it going" impossible (scripted while building: mashing Interact while pushing
  into the pocket wins exactly like the intended solution, because the door only lets the press
  land once the clock has run out).

There are just these two precision moments, one per crossing, and both are the same move.

## Likely failures and how players recover

`recovery.mjs` plays each of these and wins with nobody dead:

- **The second press is late, or never comes.** The ferry turns back and brings its passengers
  home. The winder presses again. It costs one ride (about 9 s).
- **Earth boards first** and takes the front seat. At the far stop the gate opens, but Fire is
  stuck behind him in the tunnel. The ferry brings them home, Fire steps off, Earth steps back into
  the hall, Fire takes the front, Earth the back, and Water winds again.
- **Earth tries to get off** behind Fire. The gate shuts in front of him. The ferry leaves without
  him, he walks off the end of the passage into the pit, climbs the stair to the start hall, and
  rides the second crossing.
- **Somebody walks off the dock or the parked ferry into the pit.** They climb the stair and carry
  on. The pit has no liquid and no lethal tile.
- **Water rides the first crossing.** Nobody is left at home to wind, so nothing moves until she
  gets off again. **Fire goes straight to his exit** instead of his pocket: Water waits at home
  until he comes back, which he can at any time.

The only deaths possible are walking into the other person's pocket (water for Fire and Earth,
lava for Water and Earth). Both pockets are dead ends in a wall, off every path.

## Shortcuts that were closed

- **Water crosses without Earth** (scripted: *Water rides the second trip without Earth*). The
  ferry reaches the far stop, but no heavy body is on the plate and the gate stays shut.
- **Holding the gate with a head.** It is a wide door, so it shoves whoever stands in it through
  to the far side rather than resting on them, and nobody can follow a doorstop. `check` lists
  no hold note for it. Without this, Fire could prop it for Earth to follow, and Earth, stranded
  on the far side for good, would make the level unwinnable.
- **Climbing out of the pit on the far side** (scripted: *Fire climbs out of the pit onto the far
  side from Earth's head*). The far wall is nine tiles from the pit floor, beyond any boost or
  throw (the best throw measured is 6.3 tiles).
- **Stepping or jumping off where the ferry turns back.** It turns back 1.1 tiles short, in a
  tunnel one tile high: nobody jumps, and a step forward is a fall into the pit.
- **Keeping the clock going by pressing again and again**: the pocket door shoves the presser out
  (see *Mashing* above).
- **Two people on one seat, or a rider on a head.** The tunnel is one tile high, and three bodies
  (70 px) do not fit two seats (64 px).
- **Earth winds.** Both clocks stand in liquid that is not his.

## Length

The recorded solution is 31.4 s, over the 30 s mark. All of it is the two crossings and the
moves they force. There is no walking added: the far hall's step and shelf exist to put Fire's
clock in a pocket whose mouth faces the right way for its door.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (`l33_ferryman`): a one-seat gondola that crosses while
enough switches are held and comes back when they are not. In Ferryman the puzzle is keeping
enough switches pressed, people swap places on the switches, and the passenger is whoever needs to
go. Here nobody can hold the ferry: each clock pushes its presser out, so the ferry always turns
back short and has to be restarted after it has given up. The whole puzzle is about the passenger
who never gets off (the weight that opens the far gate) and about seat order in a tunnel nobody
can pass in.

**Relay** (`l60_relay`) has partners pressing timed buttons for each other. Here the timing is a
second press that has to wait for the first to run out, not a race through a window someone
else opened.

The novelty check flags the core tag as close to *Fire Escape*'s on shared words alone ("earth",
"rides"). Fire Escape has Fire riding Earth through a trapdoor. Here Earth is a ferry's key and
never gets off, which is a different action.

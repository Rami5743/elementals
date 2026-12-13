# Give Way: design, written before any JSON

**Players:** Fire + Water + Earth + Air. **Motor:** on (one precision moment).

## Core, in one sentence

The gate that lets the runaway stone down the chute opens only while Fire stands on a plate in the
stone's own lane, so Fire has to hold it until the stone is through and then get out of its way
before it reaches him, while Water does the opposite at the far end and stands in its way so it
stops on the key.

`core`: `hold-the-gate-then-get-out-of-the-way`
`ideas`: `holder-gives-way` (coined), `quorum`, `twist-backwards`

## The machine (measured in probes before building)

- A 10-tile chute: a rolling stone reaches 4 px/tick within 2 tiles and covers the chute in about
  95 ticks. On the flat it loses 0.08 px/tick² and runs out about 3 tiles.
- A closing door that comes down onto a moving stone rests on it and the stone passes; a stone
  resting against a shut door waits there and rolls on when it opens.
- A stone parks in the cell uphill of the first body in its path.
- A one-tile floor door (8 ticks to open) under a plate is crossed by a stone at 3+ px/tick, but
  anything slower, or standing, falls through: a catch for a stopped stone and for walkers.
- A one-tile roof just after the chute's last tile jams the stone; the first flat cell needs two
  tiles of headroom, the crawl may start after it.

## Layout

A loop. The hoist (right) lifts Earth and the stone from the tunnel to the top gallery. Earth pushes
the stone left along the gallery; it drops at the left end onto the head of the chute and rests
against the launch gate L. Below L the chute runs down-right to a one-tile-high crawl:

  [first flat: trapdoor A][P1 on rock, a chimney above it][trapdoor B] then two slope tiles down
  into the bay: [E, the heavy key][Water's spot, over trapdoor C][wall]

- **L** opens while P1 (in the crawl) and W (Water's spot in the bay) are both held.
- **Fire** reaches P1 only by his lava lane above the crawl (one tile of lava at its mouth, a
  one-tile-high corridor, so nobody else crosses it) and drops down the chimney onto P1. To give
  way he jumps back up the chimney onto the lava, which only he can stand on.
- **Water** reaches her spot only by her water lane, dropping down a chimney into the bay.
- **Trapdoors A and B** open under anything on them, so nobody can stand in the crawl except on P1,
  and a stone that stops anywhere in the crawl falls into the tunnel below, from where Earth takes
  it back to the hoist. Trapdoor C opens only under something heavy: Water stands on it, a stone
  that overruns the bay falls through it.
- **E** latches the exit doors, but only if it is held for the 24 ticks a tall door takes to open
  fully: a stone that only rolls across it opens nothing.
- **Air** works the hoist's turbine at the tunnel; **Earth** is the only one who can move the stone.

## Each player's job and why nobody else can do it

- **Earth:** pushes the stone onto the hoist and along the gallery to the chute. Nobody else moves a
  boulder.
- **Air:** turns the hoist's turbine (only Air turns a turbine), and brings Earth back down.
- **Fire:** holds P1 and gives way. Only he can reach P1 (the lava at the mouth of his lane) and only
  he can get out of the stone's way up the chimney (onto lava).
- **Water:** stands firm at the far end so the stone stops on E. Only she can reach the bay (her
  water lane), and Fire, Earth and Air never can.

## Forced order, and why it is not readable off the map

The release is not a button anybody presses: the stone goes the moment the second of Fire and Water
reaches their posts, so both have to be in place before it is safe to arrive, and the last one in
starts the run. The order that matters is inside the run: Fire must stay on P1 until the stone is
past L and leave before it gets to the foot of the chute.

## The twist

Fire has to give up the plate that is holding the gate open, while the stone is still coming, and
Water has to stand exactly where it is going to hit.

## Plausible wrong plans

1. **Fire keeps the gate open by staying on the plate.** The stone stops at his feet, on trapdoor
   A, and drops into the tunnel. Earth has to take it round again (a full hoist trip).
2. **Fire jumps clear as soon as the gate opens.** If he leaves before the stone is under L, L
   shuts and the stone waits against it; he drops back onto P1 and it rolls again (retry in place).
3. **Nobody waits at the far end.** The stone rolls across E, opens nothing, and falls through
   trapdoor C into the tunnel.

## Motor budget

One precision moment: Fire's give-way. Its window runs from the stone passing L (less the time L
takes to come down onto it) to the stone reaching trapdoor A, about 95 ticks of chute: at least
1.5 s, to be measured. Every miss is retried: an early jump in place, a late one by one more hoist
trip.

## Phase beyond the core

Planned from the start: the stone is not at the top at the start, so it must be brought up the
hoist (Earth + Air), and Earth must be brought back down for his door. If the level still runs
under 30 s, NOTES.md will name the further phase tried.

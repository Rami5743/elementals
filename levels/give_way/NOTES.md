# Give Way: design notes

**Introduces:** the plate that lets a stone go lies in that stone's own path. Fire opens the launch
gate by standing at the foot of the chute, so he is also the stone's brake, and the stone only goes
anywhere if he gets out of its way at the right moment: after it is through the gate, before it
reaches him. He does it twice, for two opposite reasons.

Fire + Water + Earth + Air. Motor challenge on: one timed move (the give-way), made twice, with a
1.7 s window each time and a retry after every miss.

## The map

- **The hoist** (cols 4–5): a two-tile deck from the yard (row 19) to the top gallery (row 3),
  powered by Air's turbine in the yard: up while Air turns it, back down when she lets go. Earth
  rides it with one stone at a time.
- **The gallery and the slot**: Earth pushes a stone right along the gallery into a one-tile-high
  slot, onto the chute head, where it rests against **gate L**.
- **The chute**: eleven tiles of slope down to **plate P1** (20,13) at its foot. P1 opens L. Over
  P1 is Fire's chimney, with his **lava ledge** (21,12) at its mouth, where his lane from his room
  comes in.
- **Gate G** (21,13), just beyond P1, is shut while anybody stands on P1. Three sensor plates up
  the chimney and on the ledge open it while Fire is up there. So the stone can only go on down
  the tube while Fire is up the chimney.
- **The tube** beyond G: trapdoor **B** (a stilt 1.5 tiles tall on its own plate: a stone at full
  speed crosses it, a slow or pushed one drops through to the tunnel), then two slope tiles down
  into **the bay**.
- **The bay**: key **E** (heavy, 24), **Water's pool** (25, her exit is on it), the **drain** (26)
  and the **pit** with key **C** at its bottom (27), against the bay's end wall.
- **C** (the first stone in the pit) opens **door W**, Water's way from her room down her chimney
  onto her pool, and the drain's trapdoor. **Earth's door home** (doorE, top left of the gallery)
  wants **both** E and C held.
- **The drain**: once C is pressed, its trapdoor opens onto a pocket floored with a one-way ledge.
  A stone that lands in the pocket presses the heavy plate there, which shuts the pusher door on it
  and pushes it through the ledge down to the tunnel. A player (all light, but Earth never gets
  there) just stands in the pocket and hops out.
- **The tunnel** (rows 18–19, two tiles high) runs under everything back to the yard, so a stone
  that drops into it can be hopped over and pushed home by Earth.

## The intended solution

1. Air turns the turbine; Earth rides up beside the first stone and pushes it into the slot. Air
   lets go and the deck comes back down for Earth.
2. Fire walks his lane and drops down the chimney onto P1. L opens and the stone rolls.
3. **Fire gives way**: once the stone is through L he jumps up the chimney onto his lava ledge (G
   opens under him, and stays open as long as he stays up there, so he waits until the stone is by). Nobody is in the bay (Water is still locked in her room), so the stone runs
   the whole way, over trapdoor B, over E and the pool, and drops into the pit onto **C**. Door W
   opens.
4. Water comes down her chimney onto her pool, her exit. Fire drops back onto P1.
5. Earth hops over the spare in the yard, pushes it onto the deck, and Air takes them up; Earth
   pushes it into the slot. L opens (Fire is on P1 again), and **Fire gives way a second time**.
6. This time Water is standing on her pool in its path: the spare stops in the cell uphill of her,
   on **E**. With E and C both held, Earth's door opens.
7. Fire walks his lane home; Earth crosses the shaft (the deck is still up) to his door; Air lets go
   and goes home. Solved in 20.9 s.

## Why each player is needed

- **Fire** is the opener and the brake. He is the only one who can wait on the ledge he jumps to:
  it is lava. (Water or Earth on P1 would have nowhere to go but straight back down onto it, and
  with Water on P1 there is nobody who can stand on Water's pool.)
- **Water** stops the second stone, and only she can: the spot it must be stopped from is her own
  pool, which kills anybody else. She is also the reason the first stone must not be stopped: she
  cannot reach the bay until it is in the pit.
- **Earth** is the only one who can push a stone, and the only one who rides up to do it.
- **Air** is the only one who can turn the turbine that runs the hoist, twice.

## The insight

The plate that opens the gate is right where the stone is going to land on you. Standing on it is
not enough: you have to let the stone go by giving way, up, at the moment it has passed the gate.
And the two runs want opposite things: the first stone must be let all the way through, past the
place the second must stop, because the first stone is what lets Water in to stop the second.

## Likely failures and how players recover

All five are scripted in `recovery.mjs` and win with nobody dead.

- **Fire jumps clear too soon** (before the stone is through L): L shuts in front of the stone,
  which waits in the slot. He drops back onto P1 and tries again at once. *(Measured: jumping
  earlier than 15 ticks after L starts to open does this.)*
- **Fire stands firm too long**: the stone stops against him at the chute's foot. When he does
  jump, it starts again from rest, too slowly to cross trapdoor B, and drops into the tunnel. The
  spare is sent first instead; Earth hops over the lost stone in the tunnel, pushes it back to the
  yard and onto the deck, and it becomes the second stone. *(Measured: jumping later than 118 ticks
  after L starts to open does this. The window between is 104 ticks, 1.7 s, the same both runs.)*
- **Fire tries to walk forward** off P1 ahead of the stone: G is shut while he stands on P1, so he
  cannot, and Water's pool beyond is out of his reach. He jumps after all.
- **Water is late for the second run**: the spare runs over E and her pool, drops into the drain
  and is pushed down to the tunnel. Earth fetches it as above and the run is made again.
- **Water wanders off her pool** to the right: she falls into the drain's pocket, too light to
  work its pusher, and hops out again.
- **Earth comes down the chute** behind a stone: he can reach the bay (G is open while Fire is up)
  and stand on E himself, which opens his door, but only while he stands there. He gets back the
  way a lost stone does: Fire goes up the chimney to open G, Earth stands on trapdoor B's plate,
  drops into the tunnel and rides the hoist. Fire's exit has no door, so Fire is never shut away
  from the chimney.

## Shortcuts that were closed

Scripted in `solution.mjs` under `shortcuts`; `check` reports each failing for the reason given.

- **Fire stands firm** on P1 for good: the stone stops against him, nothing reaches C, and Water
  never gets in.
- **Nobody brakes the second stone** (Water stays in her room): it drains to the tunnel and E is
  never held.
- **Earth holds E himself** instead of the second stone (he rides up alone, walks down the chute
  behind the open gate while Fire is up the chimney, and stands on E): his door opens while he
  stands there, but it needs E held at the end, so Earth can never get home.

Also thought through:
- **Stand-ins for C**: C is in a pit at the bay's end, past Water's pool, and must still be held at
  the end (Earth's door). Earth on C cannot get home, and nobody else is heavy.
- **Riding both stones up at once** (two stones on the deck, Earth on top) saves Air one trip and
  changes nothing else: the two runs still have to be made one after the other.
- **Water doing Fire's job** in the second run: she can climb the tube to P1, but nobody else can
  stand on her pool, so the second stone could not be stopped.
- `?` notes: **L** held on a head blocks the stone itself, so it skips nothing. **door W** opens
  for good once the first stone is in the pit, and before that nobody but Water is near it.
  **doorE** opens only for the end, and holding it skips nothing. **drain** and **pusher** are
  floors of the drain's pocket: nobody needs them held.
- `!` warning on **doorE**: a false positive. Rock stands directly above it to the top of the map;
  probed with the deck parked level with the gallery, nobody gets past it while it is shut.

## Length

The recorded solution runs 20.9 s, under the 30 s aimed at. Two further phases were tried and
dropped. A third run, in which Air catches the stone over her shoulder on the last slope tile and
carries it up to a third key, failed because Earth riding on Air's head could do the same thing
without the stone. A way back up from the tunnel for Fire (lava steps) made the level longer only
by walking, and with gate G Fire never falls into the tunnel, so it was removed. A third stone
would only repeat the same give-way a third time, which is padding.

## Kinship with the campaign

The nearest campaign level is **Avalanche** (`l75_avalanche`): a boulder down a long slope with
someone running ahead of it. Here nobody can outrun the stone and nobody is meant to: the one who
releases it is already standing where it will stop, and the whole skill is stepping aside at the
right moment, up and out of a chimney, with gate G closing the road ahead. The nearest of this
repo's four-player levels by ingredients, **Chute Council**, has a player dive down after a
runaway to get in front of it; here the brake is in front of it from the start, and is the one who
lets it go.

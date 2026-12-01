# Purchase (`purchase`) — Fire + Earth

**Introduces:** a lever-wired snatch block that decides *where the cage stops* rather than which
way the rope turns, read by the rope only while it is running, so the lever is always a setting for
the next ride (`gear-is-read-only-while-the-rope-runs`, coined here). Also coined:
long inverted bridges that only a crate that *stops* at their plate can finish
(`bridge-outlasts-a-passing-load`).

Motor challenge: off. Nothing is timed: every bridge, once built, stays until the counterweight
steps off; every jump is a one-tile step; the only moving thing anybody boards is a loop lift that
comes round again.

## The map

- **Earth's side (left).** The loft (Earth starts here) has the counterweight platform at its
  right end, a 2-wide platform over a 12-tile shaft down to the cellar. The cellar has a loop
  lift back up to the loft, and beyond a latched door (x5) Earth's gem and exit.
- **The cage (middle).** A sealed 2-wide shaft with the far platform of the same rope at its foot,
  and on it a crate that can never leave (it sits against the far wall and nobody can get into the
  shaft). The rope: range 12, snatch block ratio 2, platforms weigh 0 and 0.5, speed 3. Plates hang
  in the shaft where the crate stands at three heights: **home** (the cage at rest: powers the
  return lift), **middle** (6 up: builds the middle bridge) and **top** (12 up: builds the top
  bridge).
- **Fire's side (right).** Fire starts in the yard beside the **gear lever** (on = block in;
  it starts on). West of the yard an 8-tile trench, bridged only by the **top bridge**, leads to
  the **island** (Fire's gem, and a plate that latches Earth's cellar door). East of the yard a
  7-tile trench, bridged only by the **middle bridge**, leads to Fire's exit. Both trenches have a
  one-tile step at their yard end, so a fall always lands you back in the yard.

## The intended solution

1. **Fire takes the block out** (gear lever off). With it in, the coming ride would lift the crate
   only to the middle stop, and the middle bridge leads nowhere useful yet.
2. **Earth steps onto the counterweight platform** and rides it all the way down to the cellar.
   Out of gear, 2 beats 1.5 and the crate climbs the full 12 tiles to the top stop.
3. The **top bridge** closes over its trench. Fire crosses to the island: gem, and the plate that
   latches Earth's cellar door open.
4. Fire crosses back to the yard and **puts the block in**. Nothing moves: the crate stays at the
   top. This is the level's moment.
5. **Earth steps off.** The cage, now heavier than the empty platform, sinks home with the crate,
   and the platform rises back to the loft. Earth cannot ride it back up: nothing outweighs Earth.
6. With the crate home, the **return lift** runs. Earth walks to it, hops on and rides to the loft.
7. **Earth rides the platform down again.** In gear, the same full drop lifts the crate only
   6 tiles: it stops at the middle plate.
8. The **middle bridge** closes. Fire crosses to his exit.
9. Only now does Earth step off (doing it earlier drops the crate and takes the bridge away) and
   walk through the door Fire latched to the exit.

The recorded solution takes 31.7 s; par is 100 s.

## Why each player is needed

- **Earth** is the only counterweight: on the rope Earth weighs 2 against the cage and crate's 1.5
  out of gear, 0.75 in gear. Fire weighs 1 and cannot even reach the platform. Earth also has to
  be on the rope for *every* bridge to stand, so Earth can never be the one who crosses one.
- **Fire** is the only one on the bridge side: the gear lever, both bridges, the island plate.
  Earth's exit is behind a door only the island plate opens, so Earth cannot finish alone, and
  Fire's exit is beyond a bridge that only Earth's weight can build.

## The insight

The snatch block does not change which way the cage goes: Earth always sends it up. It changes
**how far**, and the rope only looks at it while it runs. So:

- the gear for a ride has to be set *before* Earth steps on, by Fire, who is standing somewhere
  else entirely;
- once the crate has stopped at the top, throwing the lever does nothing at all, and getting it to
  the middle means letting it go all the way home and riding the whole thing again: going **down**
  to come back up shorter (`twist-backwards`);
- each ride strands its operator in the cellar (`machine-strands-operator`): Earth pays for every
  change of mind with a walk to the lift and a ride back up.

## Likely failures and how players recover

- **Riding straight away, block in.** The crate stops at the middle, the middle bridge appears,
  Fire crosses it to his exit... and Earth is shut out of hers, because the island plate was never
  pressed. Recovery: Fire drops into the middle trench (step at the yard end), takes the block out,
  Earth steps off, climbs back by the lift and rides again.
- **Throwing the block in and waiting for the crate to sink to the middle.** It never moves while
  Earth stays on. Recovery: Earth steps off and rides again. Costs one lift trip.
- **Earth stepping off too soon** (before Fire is back from the island, or before Fire has crossed
  the middle bridge). The bridge opens: a Fire standing on it drops into its trench and climbs back
  into the yard; a Fire still on the island drops into the top trench and walks back to the yard
  along it. Earth climbs back by the lift (it runs whenever the crate is home, and the crate is
  always home once Earth is off the rope).
- **Earth going down first, before Fire has latched the cellar door.** The lift is on Earth's side
  of the door, so Earth can always climb back to the loft.
- **Standing under the return lift.** Its bottom stop is a step above the cellar floor with rock
  beneath, so nobody can be pushed under it; a lift that comes down on Earth's head waits there
  and carries on when Earth walks away (measured).

## Shortcuts that were closed

Each is a script in `solution.mjs` under `shortcuts`, and `check` confirms it fails:

1. **Never put the block back in**: two rides out of gear both send the crate to the top. Fire
   falls into the middle trench: no bridge.
2. **Put the block in and wait for the stopped crate to sink**: it doesn't, because the rope reads
   the gear only while running. Fire falls into the middle trench.
3. **Put the block in, Earth steps off, Fire runs onto the middle bridge as the crate falls past
   its plate.** The plate is held for well under a second as the crate passes; the 7-tile bridge
   needs nearly a second to close, so it gets only 56 px out of 224 (measured) before it retracts.
   Fire falls into the trench. This is what the long bridges are for: a short door there would
   have been a timing shortcut past the whole second ride.
4. **Skip the island and take the middle bridge first** (ride with the block in): Fire gets home,
   but Earth's cellar door was never latched. Earth is stuck at x6.

Closed by construction:

- **Riding the cage, or standing in for the crate.** The cage shaft is sealed. This also removes
  two dead ends found while building: a crate pushed into the empty shaft, or a player standing in
  it, was pushed through the cage's bottom ledge by the descending cage, which then jammed on it
  for good.
- **Jumping the trenches.** They are 8 and 7 tiles wide; Fire clears 3.
- **Climbing out of a trench on the far side.** Each trench's far wall is three tiles; the steps
  are only at the yard ends.
- **Stopping the crate between stops.** Earth can only board the platform at the loft and only
  leave it at the cellar; a jump on it doesn't take the weight off the rope.

## Kinship with the campaign

The nearest campaign level is **Dumbwaiter** (`l46_dumbwaiter`): a machine carries a load past a
ledge and the ledge keeps it, so where the load stops is the puzzle. Here the load can never be
taken off. What changes is the *stop* itself, chosen by a gear that has to be set a ride in
advance. The repo's snatch-block levels (Ratio Exchange, Rope Register) use the block to flip
which pan is heavier, or to make a balance that remembers a height. Purchase keeps the direction
fixed and uses the block only as a distance, which the rope ignores while it stands still.

What I tried to invent first: two platforms of one rope that could be left *out of step* by
changing gear mid-stroke, so that both bridges could stand at once. Probing showed the far platform
always catches up once the rope moves again, so that idea is not in this simulation. The part that
survives, that a stopped rope ignores the gear, became this level.

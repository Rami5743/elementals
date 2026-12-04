# Twin Pits

**Introduces:** two bridges on one rope. The only two floors over the two pits are the two
platforms of one pulley, so whichever bridge is down the other is up, and a bridge carries you
only while the other side of the rope (whoever is standing at the bottom of the other pit)
weighs at least as much as you. Outweigh it and you do not cross: you ride the bridge down, and
that ride is the only thing that ever brings the other bridge up.

Fire + Water + Earth, motor challenge **off**: nothing is timed, no jump is wider than two tiles,
the rope waits for as long as anyone likes, and every wrong ride costs a walk back, not the level.

## The map

- **Left bank** (start), **bridge A** (tiles 8-13), **the island** (stone, Earth's gem, and a
  shelf one tile higher at its right end), **bridge B** (tiles 22-27), **far bank** (crate at the
  far end, the three doors).
- Both bridges hang on one rope (range 6, speed 2.5). On a rope Fire and Water weigh 1, Earth 2,
  the crate 1, the stone 3; bridge A carries half a body of its own, so with nobody aboard A is
  down and B is up. A bridge that is up is flush with its banks; one that is down is the floor of
  a pit six tiles deep.
- A one-tile roof over each bridge: nobody can jump while standing on a bridge that is up, or
  jump onto one.
- Fire's private way to the island: a tower at the far left and a lava gallery above the hall
  that drops onto the island's shelf. Nobody else can stand on lava.
- Each pit has a hole in its wall at the bottom, into a corridor under the map that leads to a
  lift back up to the left bank.

## The intended solution

1. **Fire** climbs the tower, wades the lava gallery and drops onto the island's shelf (Fire's gem
   is in the gallery). Bridge A is down; nobody else can leave the left bank.
2. **Fire walks out onto bridge B.** 1 against A's 0.5: B sinks with Fire to the bottom of pit B,
   and bridge A comes up level with the left bank.
3. **Water walks onto bridge A, knowing it will sink.** 1.5 against Fire's 1: A takes Water down to
   the bottom of pit A, and bridge B brings Fire back up.
4. **Fire crosses to the far bank**, walks to the far end, gets behind the crate and pushes it back
   onto bridge B, walking on behind it. Fire and the crate (2) outweigh Water (1.5): B sinks with
   both of them, and A brings Water back up.
5. **Water crosses to the island**, over the stone and up the shelf, and **steps down into pit B**
   beside Fire and the crate (her gem is down there). B now weighs 3.
6. **Earth crosses bridge A**: 2.5 against 3, it holds. Earth hops the stone, takes the gem, and
   **pushes the stone onto bridge A from the island side**, staying on the island.
7. A (3.5) outweighs B (3): A sinks with the stone for good and B brings Fire, Water and the crate
   up level with the far bank. Fire walks home; Water pushes the crate off the bridge and hops it.
8. **Earth crosses bridge B last**: 2 against the stone's 3.5, it holds.

Fifteen moves, about 31 s in the recorded solution.

## Each player's role

- **Fire**: the only one who reaches the island before any bridge has moved; the first weight in
  pit B; the one who fetches the crate and loads it.
- **Water**: the weight that brings Fire up (by riding A down), then the second weight in pit B
  that lets bridge A bear Earth.
- **Earth**: the only one who can move the stone, and the stone is the only load heavy enough to
  bring two players and a crate up out of pit B.

## Why each player is necessary

- Without **Fire** nobody reaches the island: A starts down and only Fire can walk the lava.
- Without **Water** Earth never gets across: A carries Earth only while pit B holds at least 2.5,
  and Fire plus the crate are 2. Earth cannot take Water's ride either (shortcut 5): riding A down
  he weighs 2.5, and Fire plus the crate (2) can never bring him back up.
- Without **Earth** the stone never moves, and nothing else can outweigh the 3 in pit B.

A solver over the abstract rope (who stands where, which bridge is down) confirmed that the
shortest solution is 15 moves, and that removing any one player, the crate or the stone, or
Fire's gallery, makes the level unsolvable.

## The insight

A bridge on a rope is held by the far end of the rope, not by the bank, so the way to bring a
partner up is to go down yourself. Everyone takes a turn at the bottom of a pit, and every rescue
is somebody else's descent, until the stone ends the cycle by going down for good.

## The interlock

Water's step 3 strands her at the bottom of pit A, and she can only be brought up by Fire
outweighing her on the other bridge, which needs the crate from the far end of the far bank.
At the end the stone sinks bridge A for ever: the way back to the left bank is gone, so everyone
has to be over A before Earth pushes it, and the two in pit B are lifted out by the very move
that strands the left bank.

## The counter-intuitive step

Step 3: walking onto a bridge that is visibly going to sink under you. It looks like falling in;
it is the only way to bring Fire back up. Step 5 is the same move again: Water climbs out of one
pit only to step down into the other.

## Likely failures and how players recover

- **Earth goes first onto bridge A** (after Fire raises it). 2.5 against 1: Earth rides A down and
  Fire comes up. Fire plus the crate (2) can never lift Earth, so Earth walks out through the hole
  in pit A's wall, along the corridor and up the lift, and A comes back up for the next try (Fire
  in pit B again). Cost: about 20 s.
- **Fire runs straight across bridge B.** B sinks under her (a six-tile bridge on a fast rope
  under a one-tile roof): she arrives at the bottom of pit B, which is step 2 anyway.
- **Water and Earth try to cross A together**, or Earth steps into pit B too: the bridge they
  are on sinks, or nobody is left to push the stone. Anyone at the bottom of a pit walks out
  through the hole and rides the lift back; the rope settles by weight once its riders leave,
  so the level is never lost this way.
- **The stone pushed onto A after somebody has left pit B through its escape hole**: Earth can
  only be on the island while both light players are in pit B, but one of them may have walked
  out since. A then sinks with the stone for ever and whoever went back to the left bank is
  stranded. This is the one loss that needs a restart, and a hint says it before it happens
  ("once the stone is on a bridge it never comes back up"); the crate and the stone can also be
  lost down an escape hole, and the last hint says to restart then.

## Shortcuts that were closed

All are scripts in `shortcuts` in `solution.mjs`, and each fails for the reason given.

1. **Fire runs over bridge B and climbs out at the far end before it sinks.** Measured before the
   fix: on a five-tile bridge at speed 1-2 Fire reached the far lip 74-80 px down, inside her
   86 px jump, and walked home. Now the bridge is six tiles and the rope 2.5 px a tick, so the lip
   is past her jump: she ends at the bottom of pit B.
2. **Fire jumps off the shelf and bounces off bridge B to the far bank.** The one-tile roof over
   the bridge stops any jump onto it or off it while it is up.
3. **Earth runs over bridge A** and **4. Water runs over bridge A** before it sinks: same fix;
   both end at the bottom of pit A.
5. **Earth rides bridge A down in Water's place**: Fire and the crate (2) cannot outweigh Earth
   and the bridge (2.5); B never sinks.
6. **Earth stands on bridge A instead of pushing the stone**: 2.5 against the 3 in pit B; nothing
   moves.

Also checked: pits are six tiles deep, beyond any jump from a partner's head (about 3.7). The pit
escape holes drop three or four tiles into a one-tile corridor, so nobody climbs back up into a
pit shaft and stands under a bridge to prop it. The return lift's bottom stop is a tile above
the corridor floor, so a player standing in its shaft is a doorstop it rests on, and walks out;
measured, with a probe. The shelf keeps the stone out of pit B (a boulder never climbs a step).

## Novelty

`bridges-hang-from-one-rope` is new to the vocabulary (`node tools/novelty.mjs twin_pits`:
PASS invented). The tool flags the core tag as close to **Featherweight**
(`trapdoor-held-by-the-other-side-of-the-party`). The difference: Featherweight's trapdoor is one
platform of a rope whose partner lies flush in a bank floor, so its holders stand on the bank and
walk off at will, and the puzzle is the order of crossing. Here both platforms are bridges, the
holder of each is stranded at the bottom of the other pit, and the only way out of a pit is for
somebody to sink the other bridge: every counterweight costs a rescue, and the rescues chain
until the stone breaks the chain.

## Kinship with the campaign

Nearest: **Assay** (a scale that opens a gate, and a boulder nobody can weigh alone) and
**Counterpoise** (four players lift what only two can move). Both weigh loads on a balance to work
something else. Here the balance is the road itself: there is no gate, no switch and no wiring at
all, only which of two bridges is up, decided by who is standing at the bottom of the other pit.

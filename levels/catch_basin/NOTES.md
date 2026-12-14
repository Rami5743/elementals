# Catch Basin

**Introduces:** a runaway that only the pool's owner can stop. A rolling stone skims across any
liquid as if it were floor and stops only against a body. Over a pool of sludge, the only body that
can stand in its way is the element whose own liquid fills the last tile of that pool, so that
element alone decides where the stone stops. It floats there for good as a stepping stone, and a
second stone stops against the first. A stone nobody waits for skims on and drops away.

Four players (Fire, Water, Earth, Air), motor challenge **on**. Solution 39.7 s, par 90 s.

## The map

- **The hill** (x 13–25, surface 8) holds four stones and Earth. A one-tile **hump** at x=19
  splits it: stones A and B on the left half, C and D on the right. Players hop the hump. Stones
  never cross it.
- **Two gates** (x=12 and x=26) stand where the hill's flanks begin. One **turbine** above the hump
  opens both for 2.5 s after Air touches it. Only Earth can push a stone, and only through an open
  gate.
- Each **flank** runs four slope tiles straight down to a two-tile drop into a **pool**: three tiles
  of sludge, then one **post** at its outer end. Lava at x=4 on the left (Fire's), water at x=34 on
  the right (Water's). The roof over the pools and the outer floors is two tiles up, so nobody jumps
  or glides across a pool.
- Past each post the floor falls away into a **drop**. A stone that nobody stopped falls onto a belt
  that carries it to a **sump**: one tile of sludge under its side's hoist. A **queue door** on each
  belt holds the next stone back while one is in the sump or the hoist is running.
- A heavy plate over the **right sump** opens **Water's door** (x=37). Water starts behind it, so
  she can reach her post only while a stone floats in that sump.
- The **hoist lever** (x=21 on the hill) runs both hoists. Each lifts whatever floats in its sump to
  a one-way mouth on the hilltop beside its gate (x=13 and x=25).
- Exits: Water's and Air's on the left outer floor, Fire's and Earth's on the right.

## The intended solution

1. Fire drops onto his lava post at the far end of the left pool.
2. Air touches the turbine on the hump. Earth pushes A, then B, through the left gate. A stops
   against Fire and floats; B stops against A. The left pool now has a two-wide island.
3. **The key.** Air steps off the hump. Earth hops it and stone C, and sends **D** through the right
   gate with *nobody* at the right post. It skims the water pool, drops, rides the belt into the right
   sump and floats there. Water's door opens.
4. Water walks out and drops onto her water post.
5. Earth hops back over C and sends it right. C stops against Water: half an island.
6. Somebody pulls the hoist lever. The right hoist lifts **D** out of the sump to the mouth beside
   the right gate. Water's door shuts behind her, which no longer matters.
7. Earth sends D right a second time. Now it stops against C and completes the right island.
8. **The swap.** Fire climbs off his post over the left island and up the flank. Water climbs off
   hers over the right island and up the other flank. Air keeps the gates open while Water crosses
   the hill to the left and Fire crosses to the right. Each goes out over the *other's* island to
   their exit. Earth follows Fire down the right flank. Air leaves last, over the left island.

## Why each player is needed

- **Fire** is the only one who can stand in the lava at the end of the left pool, the only place a
  left stone can be stopped.
- **Water** is the only one who can stand at the right post, and she alone stops the right stones.
- **Earth** is the only one who can push a stone. Every stone in the level moves because he pushes it
  off the hill.
- **Air** is the only one the turbine answers. Without her the gates never open, and no stone ever
  leaves the hill (see the shortcut where she tries to hold a gate with her body instead).

The roles are not interchangeable: swap Fire and Water and each would be standing in the other's
liquid. Each island is useless to the player who made it, because each exit is on the far side of
the *other* pool.

## The insight

**The first stone has to be thrown away.** Four stones fill four places exactly, and it looks as if
every stone is precious. But Water's post is behind a door that only a stone in the sump opens. So
one stone must be sent past everybody on purpose, and the same stone is hoisted back later as the
last stepping stone. Taking it back shuts Water's door behind her: the order is send it away, let
Water through, catch one, *then* hoist the key. This is the step that costs something, the interlock
the level is built on.

## Motor challenge

- **One precision moment**: Earth getting a stone through a gate while it is open. One touch of the
  turbine keeps a gate passable for a stone for **224 ticks (3.7 s)**, measured. Pushing one stone
  through takes about a second, and a pair fits in one window if Earth is quick. If the gate shuts
  first, Air touches the turbine again: the retry is in place, and nothing is lost.
- Every landing is two tiles wide (the second stone in each pool doubles its island). Every gap is
  one tile, under a roof that leaves room for an ordinary hop.

## Likely failures and how players recover

- **Earth sends a stone before its catcher is in place.** It skims the pool, drops to that side's
  sump, and the hoist brings it back beside the gate to push again. Proved in `recovery.mjs` (left
  side).
- **The hoist is pulled before Water has gone to her post.** The key leaves the sump and her door
  shuts. Earth sends the key past everybody again, and the door reopens. Proved in `recovery.mjs`.
- **Earth sends Water's stone while she is still behind her door.** Both right stones end up below.
  One floats on the plate and keeps the door open while the other waits at the queue door. The hoist
  lifts them one at a time, and Earth sends each to Water. Proved in `recovery.mjs`.
- **Overfilling a pool** (a third stone against a finished pair would be lost for good) cannot
  happen. The hump keeps exactly two stones on each half of the hill.
- **A jammed hoist** (a lift lowered onto a floating stone stalls for good) cannot happen. The queue
  door holds a second stone on the belt while one is in the sump or the hoist is running, and the
  hoist (12 px a tick) is back down before a queued stone reaches the sump.
- **Deaths:** stepping off a post the wrong way or missing a hop drops a player into sludge or a
  drop. Checkpoints stand on both outer floors and on the hilltop, beside each place this can happen.

## Shortcuts that were closed

All are scripts in `solution.mjs` that `check` runs and that fail for the stated reason:

- **Jumping a pool without islands.** Four tiles under a two-tile roof: Fire's running jump dies in
  the sludge. The same roof leaves no room for Air to carry a rider, or for a stack to jump.
- **Earth standing in for the key.** The only way into the sump is down through a hoist mouth, and
  the sump is sludge: Earth dies. The plate is hung over sludge, so only a floating stone presses it.
- **Water walking to her post with nothing in the sump.** Her door stops her.
- **Holding a gate with a body instead of the turbine.** A closing door rests on whoever is under it,
  and a stone pushes nobody, so a stone can never pass a doorstop. Air is 28 px tall, so a door held
  on her head is too low for a 30 px stone.

The three `?` notes from `check`:
- **gateL** and **gateR** can rest on a player's head and let partners follow. Holding them skips
  nothing that matters: no stone can pass a doorstop. Only Fire and Water ever reach the hill later,
  through islands that already exist, to cross the gates for the swap, which is what Air is holding
  them open for anyway.
- **doorW** guards only Water's closet. By the time anyone else reaches the right outer floor,
  Water has long since gone through it.

## Kinship with the campaign

The nearest campaign level is **Avalanche** (`l75_avalanche`), where a boulder runs down a long
slope and someone has to get ahead of it. Here nobody runs anywhere. The stopper is fixed by the
liquid: only the pool's own element can stand where the stone must stop, and what it makes is a
permanent floating stepping stone for somebody else. The second half (a stone that has to be
wasted as a key and then brought back) has no campaign counterpart.

Novelty: `PASS (invented)`, with two coined keys, `owner-parks-the-runaway` and
`key-sent-past-everyone-first`. The core-tag warnings match only on the words "only", "stone" and
"first". Mud and Moat is about Earth throwing partners up a gale, Still Air about a stone falling
through wind, Carried Across about a weighbridge. None of them has a body stopping a stone over a
pool, or a key that is thrown away and won back.

## Hints

1. Watch a stone that nobody stands in front of: it skims straight over the pool and drops away.
2. Stand in your own liquid at the far end of a pool: the stone stops just before you and floats
   there for good. A second one stops against the first.
3. Water's door opens only while a stone floats in the right sump. Send one right before she can
   stand at her post, then hoist it back up for her.

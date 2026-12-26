# Boarding Calm

**Introduces:** a wind nobody can be carried into. The only way up is a thermal (1.54) in a two-wide shaft that
lifts Air and one rider on her head, and never Water or Earth alone. Its only doorways are one tile high, so a rider
is scraped off at the door: a passenger can climb onto Air only *inside* the shaft, and that is possible only while
the wind is stilled by Earth standing on the calm plate at its foot. Earth stepping off the plate is what launches
every ride, so Earth, who keeps the calm, has to board last, by stepping off his own plate onto Air's head.

Water + Earth + Air. Motor challenge off: every move can be made at leisure. The pool freezes for good, nothing is
timed, the gap jumps are one tile, and every ride can be called again.

## The intended solution

1. **Earth crosses the shaft foot to the calm plate** (x=22). The wind stops.
2. **Air drops into the foot** beside the boarding ledge, and **Water steps off the boarding ledge onto Air's head**.
3. **Earth steps off the calm**, to the tile on its far side. The wind starts and carries Air and Water up.
   Air sets Water down in the pad nook, left of the shaft top, and goes back into the wind to wait at the top.
4. **Water stands on the freeze pad.** The two-tile pool in the stone's slot upstairs freezes for good.
5. **Earth steps back onto the calm.** Air drops down the stilled shaft, beside the calm ledge.
6. **Earth steps off the plate onto Air's head.** The step puts him aboard and starts the wind: they ride up together
   and Air sets him down on the right of the shaft top.
7. **Earth pushes the stone along its one-tile-high slot**, over the ice, and down the hole at the far end.
8. **Earth jumps down the hole after it.** It drops him onto the stone in a corridor that is sealed: its door is
   shut, and he cannot climb back up. He steps off the stone into the two-tall cell beside it.
9. **He pushes the stone along the corridor onto the key plate** at its end. That opens the corridor door, which is
   his way out, and the loft gate in front of the three exits.
10. **Earth walks back through the corridor to the calm plate.** Air drops down to him again.
11. **Earth steps off the plate onto Air** and they ride up. Everyone walks to the exits: over the shaft top
    (Water), along the slot over the ice, over the hole, through the open gate.

Recorded solution: 33.7 s. Par 70 s (twice the solution, rounded up to 5 s).

## Each player's role

- **Air** is the lift. She is the only one the thermal raises, and she raises one rider with her. She makes three
  trips up and is called down twice.
- **Water** rides up first, to the freeze pad that turns the pool in the stone's slot to ice, so that the stone can
  be pushed over it. Her pad is upstairs, so she is the first passenger.
- **Earth** keeps the calm (only he is heavy enough for the plate), launches each ride by stepping off it, moves
  the stone (only he can), and follows it down the hole into the sealed corridor.

## Why each player is needed

- Without **Air** nobody leaves the ground floor: the loft is fourteen tiles above the shaft foot, the shaft has no
  ledge, and neither Water nor Earth is lifted by a 1.54 thermal (measured: Water hangs and sinks back).
- Without **Water** the pool in the slot stays liquid, the stone floats in it at the first tile and stops, and
  Earth cannot follow it; the stone never reaches the hole, the key plate stays bare and the gate stays shut.
- Without **Earth** the wind is never still, so nobody can climb onto Air (they can only climb on inside the shaft,
  where she is carried off at once), and the stone cannot be moved.

`check` confirms each: the level cannot be finished while any one of them waits in their door.

## The insight

*A passenger can only get on while the wind is still, and the only thing that stills it is Earth, so Earth's step
off the plate is the launch, and Earth himself can only get on by making that step onto Air.*

Players arrive expecting the plate to be a switch you hold while the others do something. Here holding it is the
opposite of what the riders need: it lets them board, and letting go sends them. The keeper therefore always goes
last, and his own boarding looks impossible (who holds the plate for him?) until it is seen that the step off the
plate and the step onto Air are the same step.

The second beat: the stone has to go down a hole into a corridor whose door only the stone opens, so Earth can
only reach the far side of it by jumping into a place he cannot get out of until the job is done.

### Hard requirements (references/difficulty.md)

- **Size:** 33.7 s recorded.
- **Eight dependent steps, three states:** the eleven steps above. The map is a different place after step 4 (the
  pool is ice), after step 7 (the slot is empty and the hole is open) and after step 9 (the corridor door and the
  gate stand open).
- **Two mechanisms whose interaction is the puzzle:** the calm (a heavy plate wired inverted to the wind) and the
  one-tile doorways. The doorways make the calm necessary for boarding; the calm makes launching cost the keeper his
  place. The stone, slot, hole and key plate are the second machine, reached only through the first.
- **An interlock:** stepping off the calm sends the riders up and leaves Earth below with no way to follow until
  he stills the wind again; jumping down the hole seals him in until the stone is on its plate.
- **A counter-intuitive step:** letting go of the plate is the launch; Earth gets on by leaving the very plate that
  makes getting on possible; and he has to jump into a sealed corridor.
- **One resource, several claims:** the calm. Every boarding needs it (Water's, and both of Earth's), and every
  launch needs it given up. Air's single seat is the other: three trips, one rider at a time.
- **Two plausible wrong plans:** (1) *Earth goes up first* because his ride looks hardest: the pool is still
  water, the stone floats and stops, and there is nobody downstairs to keep the calm for Water. He has to fall back
  down through the wind (which never lifts him), keep the calm for Water, and ride again. (2) *Earth pushes the stone
  down the hole and comes back down the shaft*: the corridor door is shut, so he cannot reach the stone; he has to
  call Air down, ride up again and follow it down the hole.
- **Forced order, not readable off the map:** Water before the stone (her pad), Earth last on every boarding (the
  calm), Earth after the stone (the sealed corridor). The map shows a plate and a wind; it does not show that the
  plate is the boarding platform's handbrake.
- **One sentence:** "You can only climb onto Air while Earth stills the wind, so Earth always gets on last, by
  stepping off the plate."

## Likely failures and how players recover

Nothing in the level can be used up: Earth can always fall back down through the wind and still it again; Air can
always be called down by the calm; the stone only ever moves toward the hole and, in the corridor, toward the key
plate; the pool, once frozen, stays frozen. `recovery.mjs` plays four mistakes and recovers each in place:

1. **Earth goes up first** and pushes the stone into the unfrozen pool, where it floats one tile in. He falls back
   down the shaft, keeps the calm for Water, rides again once the pool is ice, and pushes the floating stone on over
   it. (Won at 41.9 s.)
2. **Earth comes back down the shaft instead of following the stone.** The corridor door is shut. He stays on the
   calm, Air comes down, he rides up and goes down the hole. (43.3 s.)
3. **Air walks into the wind before anyone keeps the calm** and is carried up alone. Earth stills it and she drops
   back down. (35.3 s.)
4. **Water follows the stone down the hole.** She walks out ahead of Earth when the stone opens the corridor door,
   goes back to the boarding ledge and boards again from the calm. (45.0 s.)

Other things that can go wrong:

- *Earth walks on past Air's head* into the other half of the shaft foot: he has left the plate, so Air goes up
  alone. He hops back up onto the calm and she comes down again.
- *Somebody walks into the shaft foot while the wind is on*: only Air is lifted; Water and Earth just stand there.
- *Somebody falls down the hole after the stone has gone*: they land on the stone or in the corridor behind it,
  never ahead of it, and leave with Earth through the corridor door. Before the stone has gone the hole cannot be
  reached at all: the stone fills the one-tile slot in front of it, and nobody can jump in the slot.
- The pool is liquid until Water freezes it, and Earth or Air would die in it. It is in plain sight, at the far end
  of a slot nobody needs to enter before the pool is ice.

## Shortcuts that were closed

- **Carrying a rider in.** Both doorways into the shaft foot are one tile high: a rider on Air's head is scraped
  off at the door, and Air goes up alone. Proven by the shortcut script *Air carries Water into the wind on her
  head* (Water is left standing in the foot).
- **Boosting up the stilled shaft.** With the wind still, Water stands on Air and they jump in turn: the loft is
  fourteen tiles above the foot, a two-player boost reaches about seven, and the shaft has no ledge. Proven by
  *Water boosts off Air up the stilled shaft*. Earth, the third body, is on the plate keeping it still, so a
  three-high tower cannot be built in the stilled shaft at all.
- **A light player on the calm.** The plate is heavy: only Earth holds it, and the stone can never reach it (it
  lives in the slot upstairs and then in the sealed corridor, which it can only leave toward the key plate).
- **Getting round the stone.** Upstairs the stone fills a one-tile-high slot with the hole beyond it; nobody can
  jump in the slot, so nobody can stand on its far side and push it back toward the shaft. In the corridor Earth
  always arrives behind it, down the hole, and the corridor beyond is one tile high. The key plate is the dead end.
- **Holding the gate or the corridor door open.** `check` lists both as "can be held open" (? notes). Neither can
  be held before it has opened, and both are opened only by the stone on the key plate, which it never leaves: once
  open, they stay open. Holding them skips nothing.
- **Earth standing in for the stone on the key plate.** He cannot reach it: it lies beyond the stone at the end of
  the sealed corridor.

## Kinship with the campaign

The nearest campaign level is **Chimney Sweep** (l41): Air ferries passengers on her head up fans to places only a
passenger can reach, and makes many trips. Here Air's ferrying is the frame, not the puzzle: what a player does in
Chimney Sweep (put a friend on Air, fly) cannot be done here at all, because nobody can be carried into the wind.
The work is in *when* someone can get on (only in the calm), who makes the calm (Earth), and what letting go of it
does (launches the ride). **Hoist** (l72) also lifts Earth with a gale while a boulder holds a plate; there the
boulder holds a door open and Earth rides a gale strong enough for him, while here Earth can never ride a wind except
on Air and the plate stills the wind instead of driving it. Nearest in this repo: **Cold Front**, where whoever
stills the wind decides who may land; there the calm is about coming down, here it is about getting on.

Novelty: `PASS (invented)` with `board-only-in-the-calm` and `follow-the-stone-down`, both coined for this level.

## Review checklist (references/review-checklist.md)

1. *A campaign level's idea?* No: Chimney Sweep's action, carrying a friend into a fan, is exactly what this level
   forbids (see above).
2. *One barrier per element?* No: the pool is the only element barrier, and Air and Earth have none.
3. *Order not forced?* Water first (her pad is upstairs and the stone needs the ice), Earth last on every boarding
   (nobody else holds the calm), Earth after the stone (the corridor is sealed). Nobody can stand in for the stone,
   nobody can ride beside a rider, and no window can be shared.
4. *A rule nobody can see?* The rules are on screen: the fan's icon goes out while Earth is on the plate, and the
   doorways are visibly one tile high. The hints name the calm.
5. *A physics quirk is the whole level?* No.
6. *Interchangeable roles?* No: lift (Air), freezer (Water), heavy keeper and pusher (Earth).
7. *Bookkeeping?* One plate, one wind, one key plate that opens two doors at once.
8. *Padding?* The longest walk is Earth's return along the corridor, about four seconds; the rest is puzzle.
9. *A demanding ending with no retry?* The last ride can be called again as often as needed.
10. *A player without a gem?* One each: Water's by the start doorway, Air's over the loft floor, Earth's over his door.
11. *A campaign name?* No (`tools/audit.mjs --fast` passes).
12. *A gate held open with a head?* Both doors open only for the stone on its plate, permanently.
13. *A rider goes where only the carrier should?* Riders are the point; the slot and both doorways are one tile high,
    so a rider is scraped off wherever the level needs a body alone.
14. *A plate on a one-way ledge?* There are no one-way ledges.
15. *Too long or abstract?* 34 s; one plate, one wind.
16. *Nothing to do but the solution?* The two wrong plans above are the natural first tries.

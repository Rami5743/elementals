# Seat Warmer

**Introduces:** gates that count seats, where Water's seats are pools: frozen from her pad, they
become seats anybody can sit on. Water cannot hold the pad and a seat at once, so where she crosses
decides which of her seats she can lend. At the first gate she has to stay behind on the near
pad and lend both of them, the one she leaves and the one waiting for her, then cross on the thaw.
At the second she has to go through ahead of everyone who holds a seat, to a pad beyond the gate,
and lend the two pools waiting there.

One hall in three rooms, floor at row 16, four tiles of headroom. A **seat** is a one-tile basin of
someone's own liquid with a plate hung just above it, so it is held only by someone standing in it:
lava by Fire, mud by Earth, water by Water. Water's basins are **pools**. While her freeze pad keeps
them frozen, and for 15 s after she leaves it, they are ice, and anybody standing on the ice holds
the seat. Nobody but Air ever has a mist seat, and Air has none at all. Both gates are four-tile
doors that open while **two** of their seats are filled.

- **Room A** (start): pad A (x 1), a pool seat (3) and a mud seat (6). Gate 1 at x 11.
- **Room B**: gate 1's far seats, a pool (13) and mud (16), then gate 2's near seats, lava (19) and
  mud (22). Gate 2 at x 27.
- **Room C**: pad C (28), two pool seats (30, 33), the four exits (35–38).

Pad A freezes the pools at 3 and 13 (both of gate 1's pools, on both sides of it). Pad C freezes
the pools at 30 and 33. Every near seat is five tiles or more from its gate, so nobody can get up
and run under the gate before it shuts (a four-tile door takes 24 ticks to come down, about two and
a half tiles of running).

## The intended solution

**Gate 1.**
1. Water sits in her pool (3) and Earth in the mud (6): two seats, the gate opens.
2. **Air** goes through and waits by the far pool (13).
3. Water gets up and goes to **pad A**. The gate shuts (one seat), but both of gate 1's pools are now
   ice. (Earth steps onto the near ice for her gem and back.) **Fire** sits on the near pool (3) and
   **Air** on the far one (13). Three seats, the gate opens.
4. **Earth** gets up and crosses to the far mud (16). Still three (Fire, Air, Earth).
5. **Fire** gets up and crosses. Two (Air, Earth).
6. **Water** steps off the pad. The ice holds for 15 s, and she crosses last, hopping the empty mud.
   Gate 1 is done: the near seats are empty and nobody needs gate 1 again.

**Gate 2.**
7. Fire sits in the lava (19), Earth moves into gate 2's mud (22): two seats, gate 2 opens.
8. **Water** goes through **first**, to pad C. Both far pools freeze.
9. **Air** gets up off the thawing ice at 13, crosses, and sits on the first far pool (30). Three.
10. **Fire** gets up and crosses to the second far pool (33). Two (Air and Fire on ice).
11. **Earth**, last, gets up and crosses. Everyone is through.
12. Earth and Water go home. Air gets up and goes home, and **Fire** walks back onto the ice where Air
    sat (30) for his gem before going home.

## Why each player is needed

- **Water** is the only one who can freeze a pool, and the only one who owns a pool. She is the
  reason either gate can be passed at all.
- **Earth** owns the only mud: one of the two near seats of each gate, and the far seat of gate 1.
  Nobody else can fill them.
- **Fire** owns the lava seat of gate 2, and nobody else can fill it. At gate 1 he is the near
  ice-sitter: someone has to stay behind on the near pool while Earth leaves, and Air is already
  across.
- **Air** has no seat of her own anywhere. She is the far ice-sitter at gate 1 (the one already
  across), and one of the two far ice-sitters at gate 2.

With three players gate 1 cannot be done: the two who own seats (Water and Earth) both have to
cross, and the far side needs two seats filled while the last of them leaves. Earth's mud is one.
The other is Water's pool, which only ice lets someone else hold, and the ice needs Water on a pad
on the near side. So the near pool needs a sitter too (Water has left it for the pad), and that is
two ice-sitters on top of Water and Earth. An abstract solver (seats, pads, gate counts; nobody
else's liquid) confirms that neither gate can be passed with owners alone, and that both can be
with the pad.

## The insight

**Water can lend her seats, but only from the side she is standing on.** At gate 1 the two people
who can sit are Water and Earth, and both must cross. Whoever leaves last needs two seats filled on
the far side, but the far side only ever has Earth's mud and Water's own pool. So the lending is done from behind:
Water freezes both of her pools from the near pad, one ice-sitter keeps her near seat while Earth
leaves, the other keeps the far seat that is waiting for her, and she crosses on the thaw. (She may
step off the pad and go through before the last sitter leaves the near ice: the ice holds 15 s, so
the order among the last three is free, but the pad has to be pressed on the near side first.)

At gate 2 the same pools-as-seats rule asks for the opposite order. The far side has nothing but
two pools, and the pad that freezes them is beyond the gate. So Water must go through ahead of
everyone who holds a seat, and do no sitting at all: from pad C she turns her two pools into seats for Fire and Air, the two who own
nothing over there.

## Interlocking gems

- **Earth's gem lies on Water's near pool** at gate 1. Only ice lets Earth stand there, so she can
  only take it in the moment between Water reaching pad A and Fire sitting down on that ice.
- **Fire's gem lies on the far pool Air sits on** at gate 2. He can only take it after Air has got up
  and before the ice thaws, so he walks back over the ice once Air leaves.
- **Air's gem hangs one tile above her ice seat** at gate 1. She takes it with a hop while she sits
  there. The hop lifts her off the plate for a moment, and the gate stays open only because Fire and
  Earth hold the other two seats.
- **Water's gem is over the bank just before the doors** in room C, a hop up. She can only go for it
  once she is off pad C, so it waits until Earth is through. Leaving the pad starts the 15 s thaw
  under Fire and Air.

## Likely failures and how players recover

- **Owners alone at gate 1.** Water and Earth sit, Fire and Air go through, and then either one
  getting up shuts the gate on the other. Recovery: both sit again, the gate opens, and the two
  come back (or stay). It costs a few seconds.
- **Water goes through gate 1 before freezing anything**, with Earth and an ice-less partner
  behind. She can't: with her off her near pool, only Earth's mud is held and the gate is shut. If
  she has gone through while Fire or Air held the gate on ice, she can just come back while it is
  open, since the ice is still there.
- **Fire and Air both go through gate 1 at once.** Then nobody is left to sit on the near ice when
  Earth has to leave. Recovery: Water and Earth sit again, the gate opens, and one of them comes
  back.
- **Water sits her own far pool at gate 2** instead of going to pad C. Fire gets through and Earth
  is stranded at the shut gate. Recovery: Water gets up and goes to pad C (she is on that side).
  Air and Fire sit on the ice, and Earth comes through. This is the shortcut script below.
- **Staying on the ice too long.** A pool thaws 15 s after Water leaves its pad, and anyone but
  Water standing on it then drowns, which restarts the level. 15 s is several times what any step
  takes, and the sitters only have to stay until the next person is through. This is the one
  mistake that costs a restart, and it is a visible one: the seat turns from ice back to water.
- **Hopping a basin.** Every basin is one tile wide, with banks two tiles wide between them. A
  player hopping a seated partner lands on the bank beyond.

Nothing can be lost: there are no objects, every gate is held rather than latched, and both pads
can be stood on again as often as needed.

## Shortcuts that were closed

- **Owners alone at gate 1** (script: *gate 1 by owners alone*). Water and Earth hold, Fire and Air
  cross, and Earth runs for the gate as it shuts. It fails: the gate is down before Earth gets there,
  because the near seats are five tiles from the gate.
- **Gate 2 without pad C** (script: *gate 2 without pad C*). Water sits in her own thawed far pool,
  Fire crosses, and Earth runs for the closing gate. It fails: the gate shuts with Earth and Air
  behind it.
- **Running under a closing gate.** Covered by both scripts. A four-tile door needs about 24 ticks
  to come down to head height, and the nearest seat is five tiles from it. The fastest runner (Air,
  3.4 px a tick) covers 2.6 tiles in that time.
- **Jumping a gate.** Both gates fill the hall from floor to ceiling, with rock above.
- **Standing on a partner's head over a seat.** A plate senses only the bottom 8 px of its tile, just
  above the basin, so a rider on someone's head is far above it.
- **Standing half on the bank, half over a basin.** Touching another element's liquid at all kills
  (measured: Air died with 6 px of her body over a lava basin while standing on the bank), so only
  the owner, or anyone on ice, can reach a plate's sensor.
- **One body on two seats.** The seats are three tiles apart.

## Kinship with the campaign

The nearest campaign level is **Interlock** (l30): four airlocks, one of whose switches is Water's
freeze pad. There, freezing a pool is a favour that lets somebody walk across it. Here a frozen pool
is never walked across for its own sake. It is a seat, a plate only its owner could hold, which
freezing makes anybody's. The puzzle is which of Water's seats she can lend from where she stands.
In this repo, **Round Robin** also uses a seat over the owner's liquid as a key, but there every
seat belongs to one player for good. **Cataract** and **Under the Ice** freeze pools as bridges. No
level lends a seat.

## What was tried first

The first idea was a crate as a universal seat-warmer: anybody pushes it into a basin, and only the
basin's owner can step into the liquid to push it out again. A probe killed it. A crate pushed off
a flush bank jams at the basin's edge (it floats 2 px higher than the floor, and that is a lip), and
the non-owner pushing it dies the moment their body is over the liquid. The ice version keeps
"someone else keeps your seat warm" without any object.

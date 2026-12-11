# Trapeze

**Introduces:** the counterweight is the passenger. Air glides on unchanged with whoever lands on her head, even a partner who drops onto her in mid-flight. The only weight that can send her up the rope to her launch height is Fire on the other pan, and that pan lowers him into mid-air over the sludge. So the two can never board together. Fire crosses by walking off his hanging pan into Air's glide as she sinks beneath him: a trapeze catch.

Fire + Air. Motor challenge on: one precision moment, the catch. Everything else waits for you.

## The machine

- **The start.** Both players start on the far bank, beside their doors. The doors sit beyond a strip of lava under a two-tile roof, behind a gate. The gate's torch is in Fire's corridor at the top of the far side of the map.
- **The hole and the lava tunnel.** A one-tile hole in the bank drops into a lava tunnel two tiles high that runs west under the chasm to the west room. Fire wades lava; Air dies in it, so she crosses only on his head. Nobody climbs back up the hole: from the lava Fire needs 3 tiles and jumps 2.69.
- **The lift.** A powered lift in the west room goes up a one-wide shaft to Fire's corridor. It runs only while a turbine on the room floor is touched (duration 0), and only Air can touch it. She can never ride the lift herself.
- **The rope.** One pulley (range 5, no weights). Fire's pan sits at the end of his corridor; it drops 5 tiles to hang in the open sky over the sludge. Air's pan sits at the top of a one-way shelf in the west room, too high for Fire to reach. It rises 5 tiles to the top of the block, Air's launch height. On a rope Fire pulls 1 and Air ½: Fire on his pan lifts Air, and Air on hers lifts nothing. With both on hers (Air carrying Fire), 1½ pulls against an empty pan, which is already at the bottom.
- **The chasm.** Sludge, seven tiles wide. The far bank starts 4.5 tiles from the hanging pan. A Fire who walks or jumps off the pan dies short of it (the shaft walls come down to his head, so a jump gains nothing). A gliding Air with Fire on her head reaches the bank easily, if she catches him high enough.

## The intended solution

1. **Air climbs onto Fire's head.** Fire walks into the hole and drops into the lava tunnel with her aboard, then wades west to the far room. On the way into the room he jumps for his gem under the roof.
2. **Fire steps onto the lift. Air steps off his head onto the turbine** and stays there while the lift carries him up.
3. **Fire walks along his corridor**, lighting the torch (the gate by the doors opens), to the top of his rope shaft. He waits there.
4. **Air leaves the turbine** (the empty lift sinks back), jumps up through the shelf and **walks onto her pan.**
5. **Fire steps onto his pan.** It sinks and leaves him hanging in mid-air over the sludge; Air's pan rises to the top of the block. Air steps off and walks along the block top for her gem; Fire's weight holds the rope where it is.
6. **The catch.** Air jumps off the block and glides right, in under Fire's pan, and sinks there. **Fire walks off his pan** while she is beneath him and lands on her head. Air glides on to the far bank with him.
7. Fire jumps down off Air's head and Air climbs onto his. **Fire hops the hole, wades the lava strip** through the open gate, and both go home.

The recorded solution takes 25.3 s; par is 55 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Fire** is the only weight that lifts Air's pan (Air pulls ½, Fire 1). He is the only one who walks lava, so the trip west and the last strip both need him as the boat. Only he can light the torch.
- **Air** is the only one who can spin the turbine for Fire's lift, the only one who can reach her shelf and pan, and the only one who glides. She is the only way Fire ever gets back over the chasm.

## The insight

The pair can never board together. The obvious way to carry a partner over a gorge is to stack on the bank and glide, and here that cannot work: Air gets up only on the rope, and the rope lifts her only while Fire is on the other pan, hanging in the sky. So Fire does not ride the glide from its start. He waits on his pan and steps off into it, and Air flies in underneath him: catcher and flier. The first sign states the rule this rests on: Air glides on with whoever lands on her head.

The opening carries a second, smaller twist: you start beside the doors, and the first thing to do is leave them. Fire carries Air away down the hole, because the torch is on the far side and the trapeze is the only way back.

## Likely failures and how players recover

- **Walking straight to the doors.** The gate is shut; nothing is lost.
- **Fire goes down the hole alone.** Air cannot follow (the lava kills her) and Fire cannot come back up. Restart (about 5 s lost).
- **Stacking on Air's pan.** Air can carry Fire up through the shelf onto her pan, and nothing happens: one and a half against an empty pan that is already at the bottom. They step off; no cost but time. (Shortcut script below.)
- **Fire steps onto his pan before Air is on hers.** Her pan rises empty, out of her reach, and Fire hangs over the sludge with nowhere to go. Restart.
- **The catch is missed.** Fire falls into the sludge and the level restarts. The window: measured with the solution's own approach, Fire can step off anywhere from about 0.4 s before Air arrives under the pan to 0.7 s after, about 1.1 s in all. An Air who comes in higher, just under the pan, widens it by about another 0.3 s. It is the one precision moment. It is about 20 s into the level, and the rest after it is the lava strip, which asks for no skill. Checkpoint mode has a post in the west room, but a miss there still strands Air on the far bank, so plan on a restart.

## Shortcuts that were closed

Each is a script in `solution.mjs` that `check` runs and must see fail:

- **Fire walks off his pan to the far bank** (and **jumps off it**): he dies in the sludge, short of the bank (x 20.2 against 21). The shaft walls come down to his head, so a jump from the pan gains no distance.
- **Air carries Fire onto her own pan**: the rope never moves.
- **Fire lights the torch, rides the lift back down and goes home through the lava tunnel**: he cannot climb out of the hole (3 tiles from the lava against a 2.69-tile jump). Air could jump out from his head, but she cannot bring him.

Others checked by reasoning:

- **Air reaching the launch height without the rope:** the block top is reachable only from the sky. The lift needs Air's turbine held, so she can never ride it. A boost in the west room is capped by its roof, and the only gap in that roof is Air's pan shaft, which a boost does not clear (needs 8 tiles, gets about 7).
- **Air reaching Fire's corridor or pan,** where she could stand under him and walk off gliding with him: the corridor is reached only by the lift. Its floor is rock above the sky, and Air's best jump from her pan tops out about three rows below it.
- **The `?` note on the gate:** it is opened by a torch, which stays lit for good, so the gate never closes again. Holding it with a head skips nothing.
- **A lift or pan carrying a passenger alongside:** every carrier is one tile wide.

## Kinship with the campaign

The nearest campaign levels are **Hod Carrier** and **Leap of Faith**. In Hod Carrier a crate is pushed off a ledge onto the head of Air, who waits beneath it, and she glides it over the gorge. In Leap of Faith Fire rides Air's glide and jumps off mid-flight to reach a crag. Trapeze is the reverse of the second and the living version of the first. The passenger boards in mid-flight, walking off a ledge into a glide that is already under way. He has to, because he is the weight that put Air up there, and the rope leaves him hanging where nobody can stack. Crosswind (Water rides Air's glide) is the plain stacked carry that this level rules out.

## What I tried to invent first

The first draft built the second phase on ice that bears Fire once (from Hot Foot, at three players), with Fire riding home on Air's head over a spent run. Probing showed the hole: under a two-tile roof Fire can hop along the run and spend only a few ticks per block, so he crosses it several times and never needs the ride. The mid-air catch came out of the same probes and became the level.

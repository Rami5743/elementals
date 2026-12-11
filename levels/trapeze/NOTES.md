# Trapeze

**Introduces:** the counterweight is the passenger. Air glides on unchanged with whoever lands on her head, even a partner who drops onto her in mid-flight. The only weight that can send her up the rope to her launch height is Fire on the other pan, and that pan lowers him into mid-air over the chasm. So the two can never board together. Fire crosses by walking off his hanging pan into Air's glide as she sinks beneath him: a trapeze catch.

Fire + Air. Motor challenge on: one precision moment, the catch. It can be tried again in place, and everything else waits for you.

## The machine

- **The start.** Both players start on the far bank, beside their doors. The doors sit beyond a strip of lava under a two-tile roof, behind a gate. The gate's torch is in Fire's corridor at the top of the far side of the map.
- **The hole and the lava tunnel.** A one-tile hole in the bank drops into a lava tunnel two tiles high, which runs west under the chasm to the west room. Fire wades lava; Air dies in it, so she goes west only on his head. Nobody climbs back up the hole: from the lava Fire needs 3 tiles and jumps 2.69.
- **Air's shelf and the lift.** In the west room a one-way shelf hangs four tiles above the floor. That is too high for either of them alone (Air jumps 3.75, Fire 2.69), so Air reaches it by jumping up from Fire's head. On the shelf stand the turbine and the foot of Air's rope pan. The turbine powers a lift (duration 0: it runs only while Air is in it) that carries Fire up a one-wide shaft to his corridor. Air can never ride the lift, because she is the one holding it.
- **The rope.** One pulley (range 5, no weights). Fire's pan sits at the end of his corridor; it drops 5 tiles to hang in the open sky over the chasm. Air's pan is at the end of her shelf. It rises 5 tiles to the top of the block, Air's launch height, which she can reach no other way. On a rope Fire pulls 1 and Air ½: Fire on his pan lifts Air, and Air on hers lifts nothing.
- **The chasm.** Its floor is the lava tunnel itself: open from the sky straight down to Fire's lava. A Fire who misses the catch lands in his own liquid, alive, where Air cannot stand under him. From there he can never get up onto the far bank: 3 tiles from the lava, and nobody can carry him. The far bank starts at x 23, five tiles past his hanging pan. A Fire who walks or jumps off the pan has his centre at x 22.0 by the time he falls to bank height, and his body ends 0.65 tiles short of the bank (the shaft walls come down to his head, so a jump gains nothing). A gliding Air with Fire on her head reaches it easily if she catches him high enough.
- **The breeze.** The torch also starts a breeze (0.9, which lifts nobody but Air) in a column on the far bank, four rows above its floor. Before the torch it is still, so it cannot replace the trip west. After the torch it is how Air gets back up to try again from the far side.

## The intended solution

1. **Air climbs onto Fire's head.** Fire walks into the hole and drops into the lava tunnel with her aboard, then wades west into the far room. He jumps for his gem under the roof on the way.
2. **Fire stands under Air's shelf; Air jumps up onto it from his head.** Fire walks onto the lift; Air steps into the turbine and holds it while the lift carries him up.
3. **Fire walks along his corridor**, lighting the torch (the gate by the doors opens and the breeze starts), to the top of his rope shaft, and waits there.
4. **Air leaves the turbine** (the empty lift sinks back) and **walks onto her pan.**
5. **Fire steps onto his pan.** It sinks and leaves him hanging in mid-air over the chasm; Air's pan rises to the top of the block. Air steps off along the block top for her gem; Fire's weight holds the rope where it is.
6. **The catch.** Air jumps off the block and glides right, passes just under Fire's pan, and sinks there. **Fire walks off his pan** while she is beneath him and lands on her head. Air glides on to the far bank with him.
7. Fire jumps down off Air's head and Air climbs onto his. **Fire hops the hole, wades the lava strip** through the open gate, and both go home.

The recorded solution takes 28.4 s; par is 60 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Fire** is the only weight that lifts Air's pan (Air pulls ½, Fire 1). He is Air's step up to her shelf, and the only one who walks lava, so the trip west and the last strip both need him as the boat. He is the only one who lights the torch.
- **Air** is the only one who can spin the turbine for Fire's lift, and the only one who glides. She is the only way Fire ever gets back over the chasm.

## The insight

The pair can never board together. The obvious way to carry a partner over a gorge is to stack on the bank and glide, and here that cannot work: Air gets up only on the rope, and the rope lifts her only while Fire is on the other pan, hanging in the sky. So Fire does not ride the glide from its start. He waits on his pan and steps off into it, and Air flies in underneath him: catcher and flier. The first sign states the rule this rests on: Air glides on with whoever lands on her head.

The opening carries a second, smaller twist: you start beside the doors, and the first thing to do is leave them. Fire carries Air away down the hole, because the torch is on the far side and the trapeze is the only way back.

## The catch window

Measured from the recorded solution by branching on the tick at which Fire walks off. Air glides in from her pan just under his, then sinks without steering at a chosen spot; each branch counts as a success only if the pair lands on the far bank. Probe in the scratchpad, `trapeze/window.mjs`.

| Air sinks at x | Fire may walk off during | window |
|---|---|---|
| 18.4 | 24 ticks before she gets there to 76 after | 100 ticks, 1.7 s |
| 19.6 (the solution) | 24 before to 86 after | 110 ticks, 1.85 s |
| 20.0 | 24 before to 90 after | 114 ticks, 1.9 s |

Every window is unbroken, and Fire can also steer while he falls. The first draft gave 1.1 s; this one has more room because of three changes. Fire's pan was moved a tile right, so Air's natural glide line passes just under it. The whole trapeze was raised a row. And the chasm floor was opened into the tunnel, so the pair only has to clear the bank's edge, not a sludge surface a row higher.

## Likely failures and how players recover

Every one of these is recovered in place; three of them are proved by `recovery.mjs`, which plays the mistake, retries the catch and wins.

- **Walking straight to the doors.** The gate is shut; nothing is lost.
- **Fire goes down the hole alone.** Air cannot follow (the lava kills her) and Fire cannot come back up. Restart, about 5 s lost.
- **Stacking.** Air on Fire's head cannot clear her own shelf (her jump with a rider tops out a quarter tile short), but Fire, on top, does. On her pan alone he lifts nothing, because Fire's pan is empty. He jumps down; no cost but time. This is also a shortcut script.
- **Fire steps onto his pan, or off it, too soon** (recovery 1). He lands in the lava under the chasm. With his weight gone, Air's pan sinks back to her shelf with her on it. He wades west to the lift, she holds the turbine, and they go again.
- **Air glides past and Fire never steps off** (recovery 2). She lands on the far bank. The breeze takes her up; she glides back west, sinks under his pan and catches him on the second pass.
- **Fire steps off after Air has gone by** (recovery 3). The rope stops with her pan up at the top and his down, empty. She rides the breeze up and glides west onto her own pan at the top of the block. It sinks with her to the shelf and brings his pan back up to the corridor. He wades west and they go again.
- **Air dives straight down onto Fire in the lava after he misses.** This is also recovered, and is the usual retry: she lands on his head, he wades west. While Air is in the air the rope still counts her, so it runs back while she glides down. If she drops so fast that her pan is left in the top two rows of its shaft, she can still reach it from the shelf through the notch beside the shaft, except in its top 1.25 tiles. That band needs her to land on him within about a third of a second of his landing, and then the far bank's breeze fetches the pan as in recovery 3.
- Checkpoint mode has a post in the west room, but nothing in the level kills anyone who is playing sensibly. Air dies only by flying into lava.

## Shortcuts that were closed

Each is a script in `solution.mjs` that `check` runs and must see fail:

- **Fire walks off his pan to the far bank** (and **jumps off it**). He lands alive in the lava under the chasm and is stranded there: from the lava he cannot get up onto the bank, however often he tries.
- **Air carries Fire onto her own pan.** He gets up there; the rope never moves.
- **Fire lights the torch, rides the lift back down and goes home through the lava tunnel.** He cannot climb out of the hole (3 tiles from the lava against a 2.69-tile jump).

Others checked by reasoning:

- **Air reaching the launch height without the rope.** The block top is reached from the sky or by her pan. The lift needs Air's turbine held, so she never rides it. A boost in the west room is capped by its roof, whose only gaps are her pan's shaft and the notch beside it, and neither reaches the block top. The breeze is still until the torch is lit. Fire lights the torch only from his corridor, which needs Air at the turbine. Once Fire is up, Air leaves the west room only on her pan, lifted by him.
- **Air reaching Fire's corridor or his pan,** where she could stand under him and walk off gliding with him. The corridor is reached only by the lift. Its floor is rock above the sky, and neither Air's best jump nor the top of the breeze gets her into the rope shaft from below.
- **A boost out of the lava under the chasm.** Air cannot stand in lava, so she is never under him; Fire can be her step, never the other way round.
- **The `?` note on the gate.** It is opened by a torch, which stays lit for good, so the gate never closes again. Holding it with a head skips nothing.
- **A lift or pan carrying a passenger alongside.** Every carrier is one tile wide.

## Review checklist

1. **A campaign level's action?** No; see the kinship section. Boarding in mid-flight is new.
2. **One barrier per element?** No element barriers at all: the lava and the rope are the machine.
3. **Order forced?**
   - Nothing stands in for the counterweight: there is no crate, and the stack lifts nothing.
   - The lift carries one, and its operator can never ride it.
   - Fire is out of reach of Air's shelf except as her step.
4. **Invisible rule?** That a partner landing on a gliding Air rides on is stated by the first sign, read at the start. The rope's weights show themselves the first time Air stands on her pan and nothing happens.
5. **A quirk plus a walk?** No: the catch is the third of three exchanges. Fire is the boat, Air holds the lift, and Fire is the weight; then she catches him.
6. **Interchangeable roles?** No: lava, torch and weight are Fire's; the turbine, the glide and the breeze are Air's.
7. **Bookkeeping?** One torch, one turbine, one rope.
8. **Padding?** The walk west is the opening's twist, and its length is the price of leaving the doors. Nothing re-climbs.
9. **A demanding ending with no retry?** The catch is retried in place in every way it can be missed (three recovery proofs). The ending after it is the lava strip.
10. **A gem each?** Yes:
    - Fire's gem is under the west room's roof, a jump on the way in.
    - Air's gem is at the far end of the block top, a walk once her pan is up.
11. **A campaign level's name?** No; checked by `tools/audit.mjs`.
12. **A gate held with a head?** The only gate latches open with its torch.
13. **A rider where only the carrier should go?**
    - Air on Fire's head in the lava is the intended ferry.
    - Fire on Air's head reaches only her shelf, which is harmless.
14. **A plate on a one-way ledge?** No plates.
15. **Too long or abstract?** 28 s; a rope, a turbine and a glide.
16. **A wrong idea first?** Yes, three:
    - walking to the doors
    - stacking for a glide
    - Fire riding the rope with Air

## Kinship with the campaign

The nearest campaign levels are **Hod Carrier** and **Leap of Faith**. In Hod Carrier a crate is pushed off a ledge onto the head of Air, who waits beneath it, and she glides it over the gorge. In Leap of Faith Fire rides Air's glide and jumps off mid-flight to reach a crag. Trapeze is the reverse of the second and the living version of the first. The passenger boards in mid-flight, walking off a ledge into a glide that is already under way. He has to, because he is the weight that put Air up there, and the rope leaves him hanging where nobody can stack. Crosswind (Water rides Air's glide) is the plain stacked carry that this level rules out.

## What I tried to invent first

The first draft built the second phase on ice that bears Fire once (from Hot Foot, at three players), with Fire riding home on Air's head over a spent run. Probing showed the hole: under a two-tile roof Fire can hop along the run and spend only a few ticks per block, so he crosses it several times and never needs the ride. The mid-air catch came out of the same probes and became the level.

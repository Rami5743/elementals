# Left Afloat

**Introduces:** a crate floating in Fire's lava is a raft that only Fire can push, and only away from himself, and Water standing on it stays wherever he leaves it, so he can moor her under a freeze pad hung over the lava and walk off across the ice she makes. (Idea keys `raft-moors-the-freezer` and `near-pad-freezes-the-far-pool`, both new.)

Fire + Water, challenge: mind. Solution 29.8 s, par 60 s.

## The map

- **West hall** (top left, where both start). Water's door is behind a gate the torch opens. A lever runs the **slipway**: a one-tile lift at the west end of the canal, up flush with the bank or down flush with the lava. The ladder hole drops to the lower hall.
- **The canal**: one row of lava under a two-tile roof, from the slipway to the **lock** (a door the island's lamp opens for good). The raft starts on the raised slipway. **Pad A** hangs over the slipway, **pad B** (two tiles wide) over the last two tiles before the lock.
- **Island** (top right, beyond the lock): the **lamp**, and a hatch down to room B.
- **Lower road**: lower hall, **pool B** (a one-tile-high water tunnel), a lava crawl (Fire only), a **three-tile drop** into room B (no way back up), the hatch ladder, **pool A** (one tile high), and the **torch room** with the torch and Fire's door behind a gate.
- Pad A freezes **pool A**, the far pool; pad B freezes **pool B**, the near one. Each stays frozen 5 s after Water steps off.

## The intended solution

1. Water fetches her gem in the lower hall and climbs back.
2. Fire pushes the raft off the raised slipway into the canal and stays on the slipway. Water pulls the lever: the slipway sinks, taking Fire into his lava behind the raft.
3. Water steps onto Fire's head and onto the raft, and stands toward its front.
4. Fire rows her east, away from pad A, to pad B against the lock. Pool B freezes.
5. Fire wades back west, climbs out, and goes down the ladder. He crosses pool B on the ice and the lava crawl, then drops into room B (his gem is a jump there). From here there is no way back west.
6. He climbs the hatch to the island and lights the lamp, which opens the lock for good.
7. He wades in through the lock behind the raft. Water steps to its west end, and he pushes her all the way back to the slipway, onto pad A. Pool A freezes; pool B thaws behind him, which no longer matters.
8. Fire goes back down the hatch, crosses pool A on the ice, and lights the torch, which opens both doors. He goes into his own door, beyond pool A.
9. Water steps ashore from the moored raft and goes into her door.

## Why each player is needed

- **Fire** is the only one who can move the raft: it floats in his lava, and nobody else can wade behind it. He is also the only one who can light the lamp and the torch, and the only one who can walk the lava crawl to room B.
- **Water** is the only one a freeze pad answers to. Both pads hang over the lava, so she can only be there standing on the raft, or on Fire's head, which pins him.
- `check` confirms each alone is helpless (co-op tests), and the shortcut scripts below show the two jobs can't be done by one body.

## The insight

The raft is a seat that outlasts the rower. Carried on Fire's head, Water reaches every pad, but then Fire can never leave. On the raft she stays put while he walks off across her ice.

The twist is that the pad she starts beside is the one Fire needs last. Pad A, at the slipway, freezes the far pool. So she has to be rowed away from it, out to pad B, before he can take one step towards the torch. And since the raft only goes away from whoever pushes it, the only way to bring her back is from the other side: over the first ice, through the hatch, and back in through the lock.

In one sentence: *Fire rows Water out to the far pad and leaves her there, then comes round the long way to push her home to the near one.*

## Likely failures and how players recover

`recovery.mjs` plays each of these and wins.

- **Water rides Fire's head to a pad.** The pool freezes, but Fire can't leave without taking her with him. They go back, and she boards the raft.
- **The obvious first plan:** Water stays at pad A (on the raised slipway, beside the start) and Fire goes for the torch. Pool B, first on his road, is water, so he climbs back up the ladder. (Recovery 4; shortcut 1 proves it fails.)
- **Fire climbs over the empty raft and pushes it back onto the slipway**, where nothing can get behind it. He climbs out over it, Water raises the slipway (which lifts the raft to the bank), Fire pushes it off again, and Water lowers him in behind it. (Recovery 1.)
- **Fire rows the raft out empty.** He wades back, Water rides his head along the canal, and she steps aboard at pad B. (Recovery 3.)
- **Water steps ashore at the slipway early**, before Fire has crossed pool A. The ice goes after 5 s and Fire finds water. She steps back aboard (the raft is moored against the bank) and the pool freezes again. (Recovery 2.) Fire's door is beyond pool A, so he crosses it only once, and Water stepping off after that is harmless.
- **Fire pushes and nothing moves.** A rider standing over the raft's back edge is in the way of the pusher's head (her feet sit 2 px below it). She steps toward the way it is going; the first hint says so.
- **One death to warn of:** lowering the slipway while Water stands on it bare, not on the raft, sinks her into the lava. The sign by the lever says it sinks into the lava. Standing on the raft she rides it up and down safely.

## Shortcuts that were closed

Every one of these is a script in `shortcuts`, and `check` reports each failing for the reason given.

- **Water holds pad A from the slipway and Fire goes straight for the torch.** Fire dies stepping into pool B, which is water.
- **Fire launches the raft, climbs over it and wades east to the island.** The lock stops him (`could not walk to 21`). It opens only from the island side, which he reaches only over pool B's ice.
- **Water goes round below to board from the island.** She dies at the lava crawl. She can never reach room B, the hatch or the island, so she can only board at the slipway, from Fire's head.
- **Fire gets east of the raft with Water aboard.** Under the two-tile roof he can't climb over a raft with her on it (he can over an empty one). After the three-tile drop into room B there is no road back west at all.
- **Overrunning pad B.** The lock stands right after pad B, so the raft can't be rowed past it before the lamp is lit. After that, Fire can never again be west of the raft to push it east.
- **Pre-freezing pool A.** Ice lasts only 5 s after Water steps off. The earliest she can press pad A (while boarding, from Fire's head) is far more than 5 s from Fire's first chance to reach pool A.
- The `?` notes on **lock**, **gate_w** and **gate_f**: all three are opened by a torch, which stays lit, so they are never open before they should be and never close again. Holding one with a head skips nothing.

## Hard requirements (references/difficulty.md)

- **Steps:** launch, lower the slipway, board, row out, go round over ice B (one-way), climb the hatch, light the lamp, push back, cross ice A, light the torch, step ashore. Each depends on the one before. The map's states: the raft on the slipway; Water moored at B with pool B frozen; the lock open; Water moored at A with pool A frozen; the doors open.
- **Two mechanisms:** the raft (a seat only Fire can move, one way at a time) and the crossed pads (the near pad freezes the far pool).
- **Interlock:** Water is stranded on the lava the whole time Fire is away. The drop into room B costs Fire the road west, so the only way back to her is from the far side.
- **Counter-intuitive step:** Water starts at the pad she needs last, and has to be taken away from it and brought back.
- **One resource, two claims:** one raft, and one Water, wanted at both pads, in an order the canal reads backwards.
- **Wrong plans:** stay at the near pad (pool B blocks Fire); carry her on Fire's head (he can't leave).

## Length

The solution runs 29.8 s, just under 30. The further phase I built and tried was Fire coming back over pool A after the torch, to a door on the island. It was cut because it was not real puzzle: it added only walking, and it made Water stepping ashore at the wrong moment a death for Fire (the ice thaws under him), not a mistake that costs time. With his door beyond pool A he crosses it once.

## Novelty

`node tools/novelty.mjs left_afloat`: **PASS (invented)**.

What I tried to invent first was **ice insulation**: Fire carried on Water's head never touches the ice under her, so an ice bridge over lava survives a carried Fire and melts under a walking one. It was dropped because a melted slab is gone for good. With two players Fire can always ferry Water over the lava instead, so the carry was either optional or a misstep stranded the level.

## Kinship with the campaign

Nearest campaign level: **Box Relay** (`l05_box_relay`): a box, a pool, and a plate held at the right moment. There the box is a weight carried to a plate. Here the crate is a boat in the lava that only Fire can move, and its job is to be somewhere for Water to stand while Fire is gone.

Nearest in this repo: **Two Wells** (2p), where Water rides a floating crate in Fire's lava well onto a lift. There the crate goes straight up a lift and nobody steers it. Here it is pushed along a canal, only away from its rower, and the puzzle is the order of its stops.

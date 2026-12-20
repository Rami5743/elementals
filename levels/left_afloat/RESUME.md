# Left Afloat — resume

## Design
Fire + Water, motor off. A crate floating in Fire's lava canal is a raft only Fire can push, and only away from himself; Water rides it to freeze pads hung over the lava and stays moored there while Fire walks off across the ice she makes below. The pad at the slipway (where Water starts) freezes the far pool, so Fire must row her away from it to the far pad, cross that ice (a one-way drop), climb a hatch to the island, light the lamp that opens the lock, and push her back to the slipway from the far side, then cross the second ice to the torch that opens both exits.

## What passes
`check`: no problems; solved in 35.6 s (par 75 s), 2/2 gems; co-op checks; three shortcuts fail for the intended reasons. Novelty PASS (invented). Layout v4: slipway lift at pad A (relaunches a raft jammed at the west end), lamp-opened lock after pad B (stops overshoot), three-tile drop into room B (Fire can never get west of the raft again).

## What fails
Nothing in `check`. Not yet written: NOTES.md, recovery.mjs; not yet run: build.mjs, catalog.mjs.

## Next
recovery.mjs (raft pushed back onto the slipway early -> raise it and relaunch; Water ashore early -> re-board; empty raft rowed out -> carry Water to it), NOTES.md, review checklist, build + catalog.

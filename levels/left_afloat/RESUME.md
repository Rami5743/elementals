# Left Afloat — resume

## Design
Fire + Water, motor off. A crate floating in Fire's lava canal is a raft only Fire can push, and only away from himself; Water rides it to freeze pads hung over the lava and stays moored there while Fire walks off across the ice she makes below (a head-carry reaches the pads too, but then Fire can never leave her). Two pads along the canal freeze the two pools on Fire's lower road in crossed order (the near pad freezes the far pool), so Fire rows her past the first pad to the second, crosses the first ice, climbs a Fire-only hatch onto the island at the canal's far end, and pushes her back to the near pad from the other side to cross the second ice to the torch that opens both doors.

## What passes
level.json validates; the solution runs end to end; co-op checks pass (neither can finish alone). Physics probed in the scratchpad: Water rides a pushed floating crate over lava safely; a pad hung at her body height over the lava reads her; the pool freezes and stays frozen while she stands there; Fire wades away and she stays moored (600+ ticks).

## What fails
`check`: "the solution leaves gems behind: water gem at 2,17" (gem one row too high for her walk). NOTES.md, meta.json, shortcuts, recovery.mjs not written yet.
Quirk found: a rider on the raft overhanging its back edge blocks the pusher (her feet are 2 px below his head); Water must stand toward the front.

## Next
Fix the gem, then NOTES/meta/shortcuts/recovery. (Done earlier: write the generator (scratchpad/kid_gloves/gen.mjs) for the layout: WH x1-7, lava canal row 14 x8-22, tunnel roof row 11, pads x13/x18, island x23-25 with hatch, lower level rows 16-19 with P_B, R_B, lava crawl to the hatch, P_A, R_A (torch).

# HOLD — sent back by the night host (2026-12-11)

Finished and passing `check`, but held before merge:

1. **Soft-lock.** Air gliding across without a passenger strands her and forces a restart.
   A mistake must be recoverable: give Air (alone) a way back to the launch side that
   carries nobody else and opens nothing — or make the lone glide impossible — while
   keeping Fire's ride on flight 1 necessary. Add it to recovery.mjs.
2. **Late release on flight 1** restarts the level from the start (the checkpoint is only
   before flight 2). Either a checkpoint before flight 1 too, or a survivable miss.

Delete this file in the commit that fixes both.

# RESUME — brake_line

## Design
The stone starts on the anvil it must end on; Air lifts it off from below (shutting gate X, Fire's
road), carries it up her lift to the shelf, Earth rolls it down a hill split into zones only Water
and Fire can reach, and each brake's berth opens Earth's way home before it rolls back onto the
anvil. Full design in DESIGN.md; generator in the session scratchpad (gen.mjs, mirrored here as
the tiles in level.json).

## What passes
Full solution wins in 41.4 s with no deaths (`node kit.mjs check brake_line`).

## What fails
- "the others finish without fire": the inner door is latched, so the stone rolling past berth L
  opens it for good. Remove the latch and make sure a passing stone can't let Earth slip through.
- par 30 s < 41.4 s (set parTicks to 2x).
- no gems yet; hatch can be held open (? note, to think through).

## Next
Drop the latch on `inner`, add a shortcut script (Earth pressed against the inner door while the
stone rolls past an empty berth L), set par, place 4 gems with tools/gem-spots.mjs, write NOTES.md.

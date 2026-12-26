# RESUME — stowaway

## Design
Fire + Earth: every way down is a pit whose trapdoor opens only for something heavy with someone on
top, with a lid on the same plates so the rider always goes down with the load. Fire rides each
stone down first and flies back up for Earth, with one more flight between to turn the lever off.

## Passes
`node kit.mjs check stowaway`: no problems, 23.6 s, par 50 s, 2/2 gems; all shortcuts fail for the
intended reason; `node levels/stowaway/recovery.mjs`: 5/5; novelty PASS (invented).

## Fails
Nothing. Warnings left (explained in NOTES): cell/stilt doors open briefly (they close behind the
one who opened them), "jump over door drop2" (a floor trapdoor under a one-tile passage).

## Next
Done; only tools/build.mjs and tools/catalog.mjs and the final push remain if this file is stale.

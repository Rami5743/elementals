# Standing Water: resume notes

## Design
Fire + Water, motor off. The bridge is a lift that stands at bank level only while something stands in Water's channel under the start bank (and the same plate opens the gate into the far hall), so Water holds up a bridge she can never cross; her only relief is the crate floating on the lava seat that props her own home door open, which Fire must take off her door, carry all the way back over the bridge to the start, drop in beside her, and then sit on the seat himself.

## What passes
`check`: no problems, 24.6 s, par 50 s, 2/2 gems, no deaths, co-op idle checks pass, four shortcut scripts fail for the blocked reason (gate held on Fire's head, jumping the shaft, the crate riding the lowered bridge, Fire propping the bridge). recovery.mjs: six mistakes, all recovered and won. novelty: PASS (invented), key stand-in-borrowed-from-the-keepers-door. audit --fast: ok.

## What fails
Nothing. Under 30 s: NOTES.md names the further phase tried (the inverted-gate seal) and why it was dropped (soft-lock).

## Next
Finished once build.mjs and catalog.mjs have run and are committed.

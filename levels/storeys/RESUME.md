# Resume: Storeys (3p, motor off, order 445)

## Design
A one-wide lift climbs until its top rider's head meets the roof, so a stack is set down one storey per body; the low door opens only while a head is at the roof and a body two below it, so only whoever carries the other two gets off there. Fire rides first at the bottom (Earth and Water on him) to light the torch for Earth's stairs, then Earth carries Water and Fire to his heavy plate, which lays the bridge for the others.

## What passes
`node kit.mjs check storeys`: no problems, 29.3 s, 3/3 gems, par 60 s; five shortcuts fail for the blocked reasons. `node levels/storeys/recovery.mjs`: plain + four mistakes, all win. `node tools/novelty.mjs storeys`: PASS (invented, low-door-takes-whoever-carries-two). `node tools/audit.mjs --fast`: ok. build.mjs and catalog.mjs have run.

## What fails
Nothing. 29.3 s is under the 30 s aim; NOTES.md has the length line (the crate phase and the long walk home were tried and dropped).

## Next
Done. Only if asked: kit.mjs solo (optional, never a goal).

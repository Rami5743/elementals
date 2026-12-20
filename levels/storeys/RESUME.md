# Resume: Storeys (3p, motor off, order 445)

## Design
A one-wide lift climbs until its top rider's head meets the roof, so a stack is set down one storey per body; the low door (east) opens only while a head is at the roof and a body is two below it, so only whoever carries the other two gets off there. Fire must ride first at the bottom (Earth and Water on him) to light the torch for Earth's stairs, then Earth carries Water and Fire to his heavy plate that brings out the bridge for the others.

## What passes
`node kit.mjs check storeys`: no problems, 29.3 s, 3/3 gems, par 60 s. Five shortcuts fail for the intended reasons (follow-through both ways, two high, Earth alone, pit jump).

## What fails
Nothing. recovery.mjs passes (plain + 4 mistakes); novelty PASS (invented); NOTES.md written. Not done yet: audit, build.mjs, catalog.mjs.

## Next
node tools/audit.mjs --fast; node tools/build.mjs; node tools/catalog.mjs; commit and push.

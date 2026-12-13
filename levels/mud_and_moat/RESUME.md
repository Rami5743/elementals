# Resume: mud_and_moat

## Design
Two 2.7 gales under a low roof: Earth's mud pad throws a rider up and keeps Earth, Water's moat pad lifts Water with one rider (Earth's only way up). Air keeps the mud wind's turbine turning so she can't be thrown, and the torch is a body too high for Fire alone, so Water is thrown first as his ladder and must come back down the drop to fetch Earth and then Air; the stone the torch drops powers the moat wind and is finally pushed along its trench onto the exit trapdoor's plate.

## What passes
Everything. `node kit.mjs check mud_and_moat`: no problems, 42.7 s, par 90 s, 4/4 gems, five shortcut scripts fail for the intended reasons. `node levels/mud_and_moat/recovery.mjs`: 4/4 mistakes recover with no deaths. `node tools/novelty.mjs mud_and_moat`: PASS (invented), `only-ladder-is-the-ride-home`. `tools/audit.mjs --fast`: ok. build.mjs and catalog.mjs run.

## What fails
Nothing.

## Next
Finished. Possible later: the solo test (`node kit.mjs solo mud_and_moat`), not run; playtest feedback.

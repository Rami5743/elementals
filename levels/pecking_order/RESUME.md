# Pecking Order: resume

## The design in two sentences
A one-wide loop lift climbs a shaft shut by three hatches and a block of ice; a loaded lift waits under a shut hatch (an empty one runs through), only the top of the tower is then level with the ledge beside it, and each hatch latches open when its owner steps off there into a pocket of their own liquid (lava, water, mist). The ice at the top melts only for Fire's head, and Fire also owns the lowest hatch, so the first ride is a tower dealt from the top (Air, Water, Fire from the bottom) and the second has Fire on top.

## What passes
Everything: `node kit.mjs check pecking_order` no problems (33.1 s, par 70 s, 3/3 gems, 3 shortcuts fail as intended); `node levels/pecking_order/recovery.mjs` 3/3 cases win with nobody dead; `node tools/novelty.mjs` PASS (invented); `node tools/audit.mjs --fast` ok (1 barrier, interlock); build + catalog regenerated.

## What fails
Nothing.

## Next
Finished. Only playtest feedback would change it.

# RESUME — night_shift (3 players: Fire, Water, Earth; motor off)

## Design
Five rooms in a row; the middle "hush" gate is wired inverted to every key in the level (a lever left ON in the first room, Earth's heavy plate, Water's water seat, Fire's lava seat), so it opens only while nothing is held. Fire must throw the lever off and be let out by Water's seat, then slip through the hush in the silence and keep the far gate from his seat for the others.

## What passes
Everything. `kit.mjs check`: no problems, 23.9 s (par 50 s), 3/3 gems, 4 shortcut scripts fail as intended. `recovery.mjs`: 4/4 mistakes recovered to a win, nobody dead. `tools/novelty.mjs`: PASS (invented). `tools/audit.mjs --fast`: ok. build.mjs and catalog.mjs run.

## What fails
Nothing. Six '!' jump-over warnings and two '?' hold notes are false positives from the crawl under the gates (explained in NOTES.md, disproved by shortcuts B-D).

## Next
Done. Optional only: `node kit.mjs solo night_shift`.

# RESUME — night_shift (3 players: Fire, Water, Earth; motor off)

## Design
Five rooms in a row; the middle "hush" gate is wired inverted to every key in the level (a lever left ON in the first room, Earth's heavy plate, Water's water seat, Fire's lava seat), so it opens only while nothing is held. Someone must throw the lever off and be let out by Water's seat, and Fire must slip through the hush alone to keep the far gate from his seat for the others.

## What passes
`node kit.mjs check night_shift`: no problems, solved in 23.3 s, no deaths, co-op checks pass, no gate-hold notes (dry holes under the gates, chutes to a crawl back to the first room — no sludge anywhere).

## What fails
Nothing. check: no problems (23.9 s, 3/3 gems, 4 shortcuts fail as intended); recovery.mjs: 4/4 cases win. Six '!' jump-over warnings and two '?' hold notes are false positives from the crawl under the gates (proved by shortcuts B-D). Missing: NOTES.md, meta.json, hints, par, ideas keys, novelty, build, catalog.

## Next
ideas.mjs keys + meta.json, NOTES.md (with the length line), hints and par, novelty, review checklist, build + catalog.

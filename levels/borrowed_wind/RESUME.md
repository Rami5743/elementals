# Resume: borrowed_wind

## Design
Earth's heavy plate keeps a gale blowing over a 16-tile chasm, but the far turbine's door opens only while he lets go of it. So Air flies over on his wind, winds the far turbine, and flies back on that borrowed wind to carry Earth across before it runs down (Fire holds the nook's second door).

## What passes
`node kit.mjs check borrowed_wind`: solved in 22.8 s (par 50 s), 3/3 gems, no deaths, co-op idle tests, and 4 shortcut scripts all fail for the right reason. Turbine window: 690-tick run-down, the round trip uses 543, slack 147 ticks (2.45 s).

## What fails
Nothing in check. Still to do: recovery.mjs, NOTES.md, meta.json, novelty, review checklist, build + catalog.

## Next
Write levels/borrowed_wind/recovery.mjs (late round trip falls into the chasm and retries; Earth lets go too early; Fire leaves the hold with Air inside; Air stranded west).

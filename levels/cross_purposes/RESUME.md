# RESUME: cross_purposes (4p, motor ON, order 478)

## Design (two sentences)
Air ferries one rider at a time over a sludge chasm, through a door held open by a clock she can
start only from the head of Fire, who alone can stand in the lava niche under it, so Fire, the
ladder, has to fly last and Earth first. Water's pad on the near side freezes the far landing for
every arrival, and the same tile stills Air's breeze home; Earth holds the scale for the exit nook,
and Fire has a lava way back if he flies too early.

## Passes
- `node kit.mjs check cross_purposes`: No problems. 26.3 s, 4/4 gems, par 55 s; 4 shortcuts fail
  for the right reasons; co-op idle tests pass.
- `node levels/cross_purposes/recovery.mjs`: 4/4 cases win.
- `node tools/novelty.mjs cross_purposes`: PASS (invented), key `landing-ice-stills-the-ferrys-wind`.
- Clock 320 ticks: 150-190 ticks of slack after the rider is aboard (both flights).

## Fails
Nothing known. Under 30 s: the length line is in NOTES.md (a third flight was tried, as repetition).

## Next
Done once `node tools/build.mjs` and `node tools/catalog.mjs` have run and are committed.

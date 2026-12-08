# RESUME — down_by_the_door (3p fire+earth+air, motor off)

## Design
Strength-2.7 gales fill two drop shafts below their mouths: Fire and Air hang in them and can never
go down, Earth falls straight through. The only way down for a light player is a partner SHUTTING
the shaft's portcullis on top of them: a closing door drives a hovering body down through the wind
(measured: Fire pushed 8 tiles in ~45 ticks).
- Phase 1: Earth (front of a one-tile crawl) falls down shaft 1 while Air holds the turbine;
  Fire hangs in the gale; Air LETS GO and the door carries Fire down. Fire melts the ice pen.
- Phase 2: Earth on the heavy scale opens shaft 2; Air hangs in it; Earth STEPS OFF to send her down.
- Phase 3 (up): shaft 3's gale reaches the loft. Fire holds the plate, Air carries Earth up on her
  head, Air spins the loft turbine so Fire can ride up last. A chute drops back from the loft.

## Passes
Map validates. Probes: door push-down works; Earth falls through 2.7; Earth on hovering Fire sinks
both (blocked by the crawl: Earth is always in front).

## Fails
Companion solution passes check: 25.4 s, no gems yet. Too short (<30 s).

## Next
lengthen (need >=30 s), gems, shortcuts, recovery.mjs, gems, NOTES, meta, novelty.

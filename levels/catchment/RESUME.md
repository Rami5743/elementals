# Catchment — resume notes

## Design
Air ferries Fire, then Earth, up a thermal to the yard; Fire lights the lamp that opens the stone's door and Earth pushes the stone down a one-tile crawl and a short shaft onto a flame floor, where its weight latches Water's door. Water can only touch the flames from underneath, so she always catches the stone herself; she wades it to a hatch that opens only with the stone on it and Air beneath, and Air carries it over her mist to the key plate that opens the exits.

## What passes
check: solved in 33.8 s, 4/4 gems, par 4200, no deaths, every player needed, two shortcuts fail for the right reasons. recovery.mjs: 5/5 cases win. novelty: PASS (invented). audit --fast: ok (one barrier). NOTES.md and meta.json written. Generator: scratchpad catchment/gen.mjs (copy gen.v9.mjs).

## What fails
Nothing. Warnings only: false "can jump over door cage" (the kit's test falls down the drop shaft) and a `?` note on the cage door (it never shuts once the lamp is lit), both explained in NOTES.md.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit everything together, push.

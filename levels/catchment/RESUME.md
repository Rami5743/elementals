# Catchment — resume notes

## Design
Air ferries Fire, then Earth, up a thermal to the yard; Fire melts the ice that pins the stone and Earth pushes it down a one-tile crawl onto a flame floor, where its weight latches Water's door. Water can only touch the flame floor from underneath, so she always catches the stone herself and must wade it through her water duct to the heavy plate that opens the exits.

## What passes
check: solved in 31.6 s with the Air hatch phase added, no deaths, every player needed. Generator in scratchpad catchment/gen.mjs (copy gen.v3.mjs).

## What fails
Warnings only: false "can jump over ice cage" (it sits in a one-tile crawl); NOTES.md missing; no gems; no shortcuts scripted. Under 30 s and fairly linear.

## Next
Add a second phase with a real interlock (aim 30 s+), gems via tools/gem-spots.mjs, shortcut scripts, NOTES.md, meta.json, recovery.mjs.

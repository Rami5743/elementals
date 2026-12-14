# Lean In: resume notes (3p Fire+Earth+Air, motor ON, order 423)

## Design
A portcullis is held open from upstairs: a player standing at the lip of a ledge halfway up its slot,
leaning into it, stops the closing door on their head, and the doorway below stays open. Earth holds
the first door's heavy plate (and can never follow, the door shuts too fast), so Fire leans in from a
lava lip on the far side to keep it open for him; standing on that lip also opens the second door, so
when Fire leaves it shuts unless Air is already leaning into it from her mist lip (precision moments:
the two leans). Each slot drops into a lower room, so nobody can hold a door from the floor.

Layout (probed): west room floor 416 | P1 slot x=11 (door rows 7-12) | middle hall floor 480 with Fire's
lava-lip shelf (row 11, x=12-16) and Air's mist-lip shelf (row 11, x=23-27) on '=' stairs | P2 slot
x=28 (door rows 9-14) | east room floor 608 (4-tile drop: nobody jumps back). Air has a 0.9 breeze
shaft + crawl from the west room to the middle (her escape if stranded west).

## What passes
check: solved in 20.8 s, no deaths, co-op idle tests pass. No gems yet, no NOTES.md.

## What fails
Nothing fails; missing: gems (one per player), shortcuts list, NOTES.md, recovery.mjs, meta.json,
novelty, build/catalog. Solve time 20.8 s (< 30): needs the length line or a further phase.

## Next
Shortcut scripts (Earth runs for the closing door; floor doorstop at the first slot; Fire walks on
without Air leaning), then gem-spots, NOTES, recovery.

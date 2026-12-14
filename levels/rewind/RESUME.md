# Rewind — resume notes

## Design (two sentences)
A 2.7 gale (lava foot, so only Fire stands in it, carrying Earth) blows only while a turbine with a short run-down
spins, and that turbine hangs halfway up Air's one-wide breeze shaft, so Air winds it only in passing: rising while
the breeze is held (Earth's heavy plate, or Water's plate in her pool once Fire's upstairs torch opens it) or falling
while nobody holds it. Fire goes up first alone to light the torch, comes back down the gale to carry Earth, and Air
winds the gale a second time; Water stays below holding the breeze that brings Air up last.

## What passes
level.json validates; the solution runs through the first wind, the torch and Fire's return down the gale.

## What fails
`earth could not reach x=3.66875 (at 6.22)`: climbOnto approached Fire from the lava side.

## Next
climbOnto(c, 'fire', 1); then the second wind, Water's pad, gems, shortcuts.

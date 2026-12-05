# Clockwinder — resume

## Design
A slow powered lift climbs only while a timed button is on, and its 10-tile climb outlasts the timer; the button can only be reached from a loop lift that dips into one element's own liquid, so whoever winds the clock (re-presses each lap) can never ride, and the rider can never wind. Fire winds from a lava loop below while Water rides up; Water winds from a water loop above while Fire rides up; Water then freezes the pool before the exits.

## What passes
level.json validates; `check` reports no problems, solved in 53.8 s, 2/2 gems, both shortcuts fail for the intended reason (lift never moves after one press; Water dies in the lava crawl).

## What fails
Nothing fails. Bottom stops raised a tile so nobody can be trapped under a lift.

## Next
Write NOTES.md, meta.json, ideas.mjs key; novelty; review checklist; build + catalog.

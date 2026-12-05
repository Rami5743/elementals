# Clockwinder — resume

## Design
A slow powered lift climbs only while a timed button is on, and its 10-tile climb outlasts the timer; the button can only be reached from a loop lift that dips into one element's own liquid, so whoever winds the clock (re-presses each lap) can never ride, and the rider can never wind. Fire winds from a lava loop below while Water rides up; Water winds from a water loop above while Fire rides up; Water then freezes the pool before the exits.

## What passes
level.json validates; `node kit.mjs check clockwinder` reports no problems, solved in 48.3 s, 2/2 gems.

## What fails
Shortcut "Fire presses once and runs" fails for the wrong reason (held Interact is not a fresh press: "timed out waiting for the button").

## Next
Fix that shortcut to tap Interact; write NOTES.md, meta.json, ideas.mjs key; novelty; review checklist; build + catalog.

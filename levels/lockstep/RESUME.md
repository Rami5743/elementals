# Resume: lockstep (2p Fire + Earth, motor ON, order 424)

## Design
Two pillars (16-tile upright doors) stand in a deep pit only while Earth holds their heavy plates; pillar 1's plate is left of it and pillar 2's is right of it, so Earth reaches the plate for Fire's next floor only by letting go of the one Fire stands on and walking under it while it draws up. Fire crosses on the tops to light a torch on the far bank and comes back the same way (two timed hops); the torch opens Earth's gate home. Full design in DESIGN.md.

## Passes
level.json validates; solution.mjs runs the core (two pillars, there and back, torch) in 12.9 s with no deaths. Pillars are doors wired inverted to heavy plates at their own foot, so they stand on Earth's head.

## Fails
Too short (12.9 s, needs 20 minimum, 30 aimed). No NOTES.md, gems, shortcuts, recovery.mjs yet.

## Next
Add a second phase (planned: a boulder as a second footing whose use competes with something else), then gems, NOTES.md, shortcuts, recovery.mjs.

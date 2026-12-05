# Resume: Return Fare (3p, Fire + Water + Air, motor ON, order 287)

## Design
Air is the only ferry over a sludge chasm and its glide only ever goes downhill, so after each crossing it must be sent home: the landing (a pool on the far lip) is ice only while Water holds her freeze pad on the near cliff, and the way back (a breeze up the far wall to a mist walkway only Air can walk) blows only while Fire stands in his lava trench on the far bank. So Fire must cross first and Water last, and Water's own crossing is a race against the thaw she starts by stepping off her pad (motor beat: a late start is seen on the pad's clock before takeoff, and she simply goes back to the pad and tries again).

## What passes
level.json validates; scripted solution wins in 22.9 s with no gems. Generator: scratchpad/return_fare/gen.mjs (copy of the map logic is in level.json).

## What fails
Too short (22.9 s < 30 s floor); no gems; no shortcut scripts; NOTES/meta not written.

## Next
Add a phase (aim 40 s), gems via tools/gem-spots.mjs, shortcuts (two riders under the roof, Water first, boost onto the walkway).

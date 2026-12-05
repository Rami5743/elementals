# Resume: Return Fare (3p, Fire + Water + Air, motor ON, order 287)

## Design
Air is the only ferry over a sludge chasm and its glide only ever goes downhill, so after each crossing it must be sent home: the landing (a pool on the far lip) is ice only while Water holds her freeze pad on the near cliff, and the way back (a breeze up the far wall to a mist walkway only Air can walk) blows only while Fire stands in his lava trench on the far bank. So Fire must cross first and Water last, and Water's own crossing is a race against the thaw she starts by stepping off her pad (motor beat: a late start is seen on the pad's clock before takeoff, and she simply goes back to the pad and tries again).

## What passes
check: no problems, 35.1 s, 3/3 gems, both shortcut scripts fail for the right reason. novelty: PASS (invented) with ferry-only-flies-downhill. audit --fast ok. NOTES.md and meta.json written.

## What fails
Nothing; build.mjs and catalog.mjs not yet run.

## Next
Run tools/build.mjs and tools/catalog.mjs, delete this file, final commit and push.

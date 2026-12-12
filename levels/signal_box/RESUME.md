# Signal Box: resume

## Design
Water's freeze pad is a points switch (west pool ice while pressed, east pool ice while not) that she can only press riding Air in the mist box, and she is also the only ladder to Fire's torch beyond the west crossing, so she must leave the box with Fire stranded across and go back in to bring him home. The box's one seat also carries Earth's scale, so Earth's key (and his east road to the stone) works only while Water is away being the ladder.

## What passes
Everything: `node kit.mjs check signal_box` reports no problems (solved in 24.9 s, par 50 s, 4/4 gems, six shortcut scripts fail for the intended reasons, no ? notes); `node levels/signal_box/recovery.mjs` wins all four mistake cases with nobody dead; `node tools/novelty.mjs signal_box` gives PASS (invented): signalman-is-the-only-ladder; `node tools/audit.mjs --fast` is ok; build and catalog regenerated.

## What fails
Nothing. Under the 30 s aim (24.9 s) by choice: no phase was added that would only repeat a carry.

## Next
Done. If revisited: a playtest of the box entries (dropping onto Air's head through a one-tile grating) to see whether people find it without the hint.

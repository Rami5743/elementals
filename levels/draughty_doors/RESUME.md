# RESUME — draughty_doors (2p, Water + Air, motor OFF)

## Design
Air's door stands at the top of the thermal that is her only way up, so she can land at home only
once the wind stops; the wind blows only while something stands on a breeze plate (Water or the
crate), so Water rides up on the crate's wind to open the lift hatch, drops back down and takes the
crate off. Air's door plate drives Water's lift DOWN, so once home Air must step out of her door to
send Water up.

## What passes
`node kit.mjs check draughty_doors`: no problems, no warnings, 22.4 s, par 45 s, 2/2 gems, four
shortcuts fail for the right reasons. `node levels/draughty_doors/recovery.mjs`: five mistakes, all
won in place. `node tools/novelty.mjs draughty_doors`: PASS (invented). `tools/audit.mjs --fast`: ok.

## What fails
Nothing.

## Next
Done, once `node tools/build.mjs` and `node tools/catalog.mjs` have run and everything is pushed.

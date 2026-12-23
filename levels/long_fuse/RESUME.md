# RESUME — long_fuse

## Design
The crate on a slow belt is a fuse: the gate upstairs is open only while it rides over plate `match`,
and the belt runs only while the gale blows (crate on the foot plate, or Air on the turbine past the
gate). Forced order Air, Fire, Water: Water holds the pool frozen from below for both crossings, then
pushes the crate back up the stopped belt and races it while Air relights the wind.

## Passes
`check`: no problems, 29.4 s, 3/3 gems, par 60 s; 8 shortcut scripts fail for the right reasons;
recovery.mjs 7/7; novelty PASS (invented: crate-is-a-fuse, wind-burns-the-fuse); audit --fast ok.
Windows: gate passable 109-117 ticks per pass; Fire's race 196 ticks spare; Water's 203 (97 from
the worst spot, behind the crate).

## Fails
Nothing known.

## Next
Done once build.mjs + catalog.mjs have run and the result is committed and pushed.

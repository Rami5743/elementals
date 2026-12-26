# RESUME — Push Rod (4 players, motor off, order 498)

## Design (two sentences)
A ram (a one-tile lift looping sideways along the hall floor) drives the one stone east until it meets a body and stalls there; nobody can outrun it, only Earth can push the stone back, and only while the ram is away. Gate B (Fire, Water, Earth's room) is open only while the stone sits on the middle mark, which needs a body just past it, so the stone runs to the end, Earth pushes it back past the mark, Air (whose home opens when the stone reaches the end) holds it while the others go home, then lets it go.

## What passes
`node kit.mjs check push_rod`: no problems (42.3 s, par 85 s, 4/4 gems, two shortcut scripts fail as intended). `node levels/push_rod/recovery.mjs`: three cases win. `node tools/novelty.mjs push_rod`: PASS (invented). `node tools/audit.mjs --fast`: push_rod ok.

## What fails
Nothing known.

## Next
Run tools/build.mjs and tools/catalog.mjs (if not done in the last commit), commit, push.

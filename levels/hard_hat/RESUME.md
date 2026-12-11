# Hard Hat — resume

## Design
Fire + Earth, motor off. A one-tile lift comes down only while something heavy is held at shoulder
height at the foot of its shaft and settles on that caller, so the caller never rides; with two
players Fire can only ride while Earth stands on the stone, and Earth can only ride while Fire
*wears* the stone (jumping up under it from the pocket below the grating) — the light player calls
the lift for the heavy one.

Plan: top hall (start, exit gate X, Fire's exit beyond it) over a shaft; west niche at the lift's
stop height holds a torch that latches the east niche's inner door; east niche holds the heavy
plate H (opens X) and Earth's exit. Order: Fire rides (Earth on the stone) and lights the torch →
Fire drops to the pocket, Earth climbs the stairs and boards → Fire wears the stone → Earth rides
into the east niche onto H → Fire walks out (the crawl scrapes the stone off), up and home through X.

## What passes
`node kit.mjs check hard_hat`: no problems, 23.9 s, all four partner tests. First draft of the
layout (no gems, no shortcuts, no hints yet).

## What fails
Nothing fails. Warning: "fire can jump over door inner" is the top-hall false positive (rock rows
9-12 above the door). The gate's ? note (holding skips nothing) still needs answering.

## Next
Shortcut scripts (Earth up from the stone, Fire up from Earth, Earth rides first), gems via
gem-spots, consider a further real phase (aim 30 s), hints/sign, NOTES, recovery.mjs.

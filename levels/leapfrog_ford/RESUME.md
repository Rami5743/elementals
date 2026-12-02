# RESUME — leapfrog_ford (4p, motor on, order 371)

Started 18:17 UTC 2026-12-02, hard stop 19:37.

**Design.** Two fords of alternating liquid stripes, each stripe wider than anyone jumps: lava/water
for Fire and Water upstairs, mud/mist for Earth and Air downstairs. Whoever's own liquid is underfoot
is the carrier, so each pair crosses only by leapfrogging: at every seam the rider steps down into
its own stripe and the old carrier jumps onto its head (new idea key `leapfrog-ford`). Upstairs pair
throws the lever opening the lower ford's gate; Earth then holds a heavy plate at the lower ford's
end that opens the upper pair's last gate.

**Passes:** level.json validates; upper ford leapfrog (4 swaps) and lever run in the script.
**Fails:** `earth died at tick 708 (x=13.34)`: Earth overshoots the last mud tile into mist.
**Next:** stop Earth short of the seam; then lower swaps under the 2-tile roof; then shortcuts (Air hopping mud alone).

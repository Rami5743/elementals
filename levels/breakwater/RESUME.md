# RESUME: Breakwater (2p Water+Earth, motor on, order 194)

Session 2 (2026-12-07): trap work in progress, not ready to merge.

What was found (measured with probe shortcuts):
- The pocket trap is real but was only the visible half. Worse: while the stone waits on the lift at
  the top, the lift is held up and only Earth can push the stone off. An Earth who is in the basin
  then (he gets there whenever he is on the slope side as the stone arrives) can never get back up.
- Water riding the conveyor she just started arrives at the lift ahead of the stone; the stone stops
  half on the platform against her, the lift scoops it and it wedges at row 16: jammed for good.
- Not workable: a platform may not overlap rock; the map edge counts as floor (opening row 21 just
  moves the pocket down a row); platforms do not press plates; drop-in loading (belt to the shaft
  edge) lets an overhanging stone call the lift and get scooped half on.

Built now:
- Ramp moved to x=11, one tile of mud at (10,20) between its foot and the lift. The rolling stone
  crosses it; Earth swims it; Water cannot reach the shaft bottom at all (she dies in mud).
  Earth can never be pinned in the pocket (the lift only comes down after Earth pushes the stone).
- A one-way stair (x=6-7, ledges every two rows) from the pocket up to the start room: the way back
  for Earth while the stone holds the lift at the top. Reachable only through the pocket.
- Earth's intended route goes through it: he follows the first stone down, rides the belt past his
  gem while the stone rides up, drops into the pocket under the raised lift, climbs the stair, and
  pushes on cue. The trap scenario is in the recorded solution.
- Water's gem moved to (14,18) so the belt does not carry her near the mud for it.

Since: blower 450 ticks (motor slack ~2.2 s when Earth pushes on sight), lift speed 1.75, Water's gem
at (29,11) (gem-spots), shortcut "Water rides the conveyor ahead of the stone" (dies in mud), NOTES and
hint 3 rewritten. Check: no problems, 30.1 s. Novelty PASS (invented). Audit ok.

Still open: the stone is lost into the pocket if Earth rides/stands on the lift exactly while it comes
along the belt (measured; documented as the known weakness). One recovery attempt (Earth down the
stair, pushes it out through the mud) failed at the first step: Down on the stair top did not drop him.
Todo before merge: build + catalog in the final commit, delete this file.

# RESUME: Breakwater (2p Water+Earth, motor on, order 194)

Design: Earth's rolling stone must stop on the last tile of a one-tile lake at the lip of a drop; the only
place to stand in its way is mid-air, where a timed updraft holds Water at the stone's height. The blower is
behind a gate that latches only when something heavy falls down the drop, so the first stone is let go and a
conveyor + stone lift bring it back.

Passes: `kit.mjs check` no problems (34.5 s, 2/2 gems, 3 shortcuts fail), novelty PASS (invented,
`buffer-hangs-in-the-draught`), audit ok, build + catalog done.

Open problem (blocks merge): a lift-shaft trap. The lift (x=9, path (9,20)->(9,7), heavy plates in every shaft
row) stays at the top while anything heavy is aboard. If a player walks the tunnel to the shaft bottom while the
platform is up (the stone waiting at the top, or Earth standing on it), they fall into tile (9,20) under the
platform's bottom stop, and the platform comes down onto them. The same happens to a stone that arrives while
Earth holds the lift at the top.

Options tried in my head, not built:
- Wall off the tunnel end: every opening the stone (32 px) passes, a player (28-30 px) passes too. Plates cannot
  tell the stone from Earth, and a door keyed to the cradle plates opens while the platform is still coming
  down.
- Clearance under the platform (option 3): moving the bottom stop to row 19 leaves 48 px under it. But then the
  stone has to be delivered flush from the belt, and the stone that straddles the belt end trips the bottom plate
  early and jams (measured earlier). Would need the whole lower floor shifted up a row and the ramp redone.
- An exit from the pocket: the belt (row 19) caps everything to the right, and the shelf/slope rock is to the left.

Next thing to try: shift the basin one row up (belt to row 18, ramp '/' at (10,18), bottom stop at row 19, pocket
row 20) and add a passage from the pocket at (10..11,20) up to the tunnel through a one-tile slot that lies
behind the ramp, so the stone cannot reach it. Then add a shortcut that walks a player into the shaft bottom while
the stone waits on the lift and shows the level still finishes.

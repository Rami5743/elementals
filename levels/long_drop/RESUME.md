# Long Drop — resume notes

**Design (two sentences).** A rolling stone comes down a launch slope and flies off a lip into a
sealed sludge vault: let go from anywhere on the slope it reaches full speed and comes to rest far
out (measured x≈15.4–16.2), but caught by a brake standing on the lip and released from the last
slope cell it drops short (x≈12.6–13.3) — so where Fire or Water stands decides which of two heavy
plates below the stone lands on, and nobody can reach the vault to put it there by hand.
Fire + Water + Air, motor ON: Air runs the return lift (turbine, Air-only) that brings the stone
back for a second throw, and the two throws open two different gates, one of which shuts again when
the stone leaves its plate.

- Idea key (to coin in tools/ideas.mjs): `brake-sets-the-throw`.
- Order 263, 3 players, challenge motor.

## Status
- Branch claude/levels-3p from origin/main. Scaffolded with `kit.mjs new`.
- Measured (scratchpad probe1.mjs): 5-tile slope `\`, lip 1 tile: release from last slope cell
  rests at 12.56; from any higher cell 15.4. Lip 0: 13.34 vs 15.8–16.2.

## Next
- Probe: stone resting on a sludge pool + plate above it; return-lift mechanism (lift that slides
  out from under the stone at the slope head).
- Then write level.json via a generator in the scratchpad.

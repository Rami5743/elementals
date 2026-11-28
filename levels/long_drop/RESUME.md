# Long Drop — resume notes

**Design (two sentences).** A rolling stone comes down a launch slope and flies off a one-tile lip
into a vault full of wind (it lifts every player out but never the stone): let go from anywhere up
the slope it flies far onto the far plate (Fire's lava gate), but stopped by somebody standing on
the lip and let go there (the brake hops back uphill over it) it drops short onto the near plate
(the exit gate). Air runs the vault belt, catches the stone in the pocket and carries it back up
through a gale, so the throws come one at a time: far first so Fire gets into its room, then short
with Water braking, because Fire is locked in and Air is the one carrying.

- Fire + Water + Air, motor ON. Idea key coined: `brake-sets-the-throw`; also `brake-is-the-pickup`.
- Order 263. Generator and probes: scratchpad gen.mjs / probe3.mjs (not in the repo).

## Measured (probe3)
- Stone let go anywhere up the slope rests at x=14.22 (far plate x14-15). Let go from the last
  cell (brake on the lip, hop uphill) rests at 11.06-11.5 (near plate x11-12).
- A brake at the lip's far right (x >= 9.3) used to leave the stone balanced on the lip edge for
  good. Fixed: a quarter-tile fan sliver (`lipguard`, x 9.75-10) lifts anyone standing that far
  right, so the held stone is never past x 8.2 and always falls off. No jam position remains.
- Stepping off the lip forward into the wind (instead of hopping back) lets it fly far.

## Status
- `node kit.mjs check long_drop`: No problems, solved in 47.7 s, par 7200; exit is now a floor hatch (no doorstop); 4 shortcuts fail for the right reasons.
- Next: shortcuts in solution.mjs, par ~7200, NOTES.md, meta.json, ideas.mjs key, novelty, build,
  catalog.

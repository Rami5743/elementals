# house_of_cards — resume notes

**Design in two sentences.** Air glides the same whatever it carries, and any rider can jump off in
flight but takes everyone above along, so the stack is a deck dealt from the top: built Air, Fire,
Water, Earth on the launch, it drops Earth on the heavy plate that opens the door ahead (and stops the
only lift back up), Water on the freeze pad that ices the landing, and carries Fire to the ice wall.
It starts with Earth already on that plate (door open, lift dead), and ends with Earth climbing Fire
to a gallery where its heavy plate raises the lift for the others.

## Status: finished

- `node kit.mjs check house_of_cards`: **No problems**: 32.4 s, par 83.3 s, 4/4 gems, 4 shortcuts
  scripted and failing for the intended reasons.
- `node tools/novelty.mjs house_of_cards`: **PASS (invented)**, key `flying-stack-dealt-from-the-top`
  (added to tools/ideas.mjs).
- `node tools/audit.mjs --fast`: ok (every player has a gem, one element barrier, interlock).
- Generator: scratchpad `house_of_cards/gen.mjs` writes level.json; `run.mjs` traces; `window.mjs`
  measures the dismount windows (Earth: take-off x 10..13; Water: x 19.5..23).
- Nothing failing. If anything is revisited: the dismount windows are about half a second of stack
  travel (a positional jump under a four-tile ledge, not a timed door).

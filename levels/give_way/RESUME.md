# Resume: give_way

## Design
A stone rolls down a chute whose launch gate opens only while Fire stands on a plate at the chute's foot (in the stone's path) and Water stands in the bay at the far end; Fire must hold until the stone is through the gate, then jump clear onto his lava ledge, while Water stays put so it parks on the key. Earth and Air bring the stone up the hoist.

## What passes
`node kit.mjs check give_way`: no problems. Solved in 11.6 s. Run verified: stone parks on E against Water, all four doors latch, everyone home.

## What fails
Nothing fails, but 11.6 s is far below the 20 s floor (30 s aim): the design needs another real phase. No gems, shortcuts, NOTES, meta, recovery yet. One `?` note on gate L (holding L skips nothing: it is the launch gate; to be answered in NOTES).

## Next
Add a real second phase (planned: the stone must be used twice), then gems, shortcuts, recovery.mjs, NOTES, meta, novelty.

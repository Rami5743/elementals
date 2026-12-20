# Passing Loop: resume notes

## Design
Fire + Water + Air. Water's seat (a plate in her own pool) is the only key to the gate, so she leaves only by posting a stand-in: the crate in a loft over the far side, reached by Air carrying Fire up the breeze, down a one-tile slot under an ice plug that only Fire melts, and down a chute onto a sludge tile beside her seat. Fire has to follow it and lands on it in her pool, so she carries him out on her head.

## What passes
`node kit.mjs check passing_loop`: no problems, 21.6 s, 3/3 gems, two shortcuts fail for the right reasons. `node levels/passing_loop/recovery.mjs`: four mistakes, all won with no deaths. `node tools/novelty.mjs passing_loop`: PASS (invented). NOTES.md and meta.json written.

## What fails
Nothing in the checks. Under 30 s (21.6 s): NOTES.md says which further phase was tried (Water rowing the crate) and why it went.

## Next
`node tools/build.mjs` and `node tools/catalog.mjs`, commit and push.

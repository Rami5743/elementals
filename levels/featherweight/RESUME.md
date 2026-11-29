# Featherweight — resume notes

**Design in two sentences.** Water + Earth + Air cross two identical-looking trapdoors, each the
walkway of a pulley whose partner platform (with a built-in ballast of 1, walkway ½) sits in the
floor beside it: on the first the partner is on the near side, so whoever is still behind holds the
trapdoor and the only working order is Earth, Water, Air; on the second it is on the far side, so
whoever is already across holds it and the order flips to Air, Water, Earth. Every crossing is an
exact balance that only works because Air weighs half on a rope (Earth 2.5 = W+A+1; Water 1.5 =
A+1; Air 1 = 1), and a wrong order drops the walker into a pit that leads back by a tunnel.

Core tag: `trapdoor-held-by-the-other-side-of-the-party`; new idea key
`rope-trapdoor-held-by-the-party` (+ `twist-backwards`, `twist-order`).

(First draft was a plank-vs-rope pair; dropped: a seesaw pan is 12 px thick, so rock under it
leaves a 20 px gap and a plank can never be a flush, one-sided bridge.)

## Layout plan
- Region 1 x1-9, floor row 12; Q1 x3-5 row 12; ladder `=` x8-9 rows 12/14 to tunnel 1.
- Corridor 1 x10-15 (1 tall, body row 11), P1 x12-13 row 12, range 4, pit to row 16.
- Region 2 x16-22; ladder x17-18; corridor 2 x23-29, P2 x26-27.
- Region 3 x30-38; heavy plate x30 (latches exit door x35); Q2 x31-33; exits x36-38.

## Status
- [x] design
- [x] level.json validates (probe: W+A behind hold Earth exactly; Air alone drops it 4 tiles)
- [ ] solution runs
- [ ] check passes

## Next
Write the generator in the scratchpad, validate, then the solution scripts.

# Holdfast — resume notes (4p, motor off, order 360)

**Design in two sentences.** Each lift is wired to a plate hung at its OWN top stop (a seal-in
circuit): a starter only has to send it up once, and from then on whatever it carried up holds it
up, so a loaded lift can never be called down — the only way to bring it back is to take its load
off at the top. The puzzle is deciding what rides up on which lift, and in what order, when the
stone that keeps one lift aloft is also the key the vault wants, and whoever steps off a lift is
the one who sends it away.

Idea key to coin: `cargo-seals-its-own-lift`.

## Status
- Design: core chosen, layout being worked out (abstract search next).
- Nothing built yet.

## Next
1. Finish the abstract state search over lifts/stone/players; make sure no state is unwinnable.
2. Generator script in scratchpad -> levels/holdfast/level.json.

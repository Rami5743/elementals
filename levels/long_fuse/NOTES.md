# Long Fuse — design (written before any JSON)

Group: Fire + Water + Air. Motor: ON.

## Core
A crate on an always-running slow belt is a fuse: the exit gate is open only while the crate
rides over its plate, so how far back up the belt you set it down is how long you have to get
round to the gate. The same crate is the only thing that can hold the gale on, so whoever goes
last has to take it off the gale (once a partner upstairs is keeping the wind on) and light the
fuse for themselves.

core tag: `crate-is-a-fuse-you-cut-to-length`
ideas: `belt-is-a-delay-line` (coined), `one-resource-two-claims` style handover
(gale foot held by the crate, later by Air's turbine), `twist-order`.

## Pieces
- Hall below: a slow belt (0.75 px/tick, right) with plate P on it a couple of tiles before the
  wall it ends at. P opens the exit gate G upstairs. A player can stand on P by walking against
  the belt; the crate only rides across it (about 2 s over a two-tile plate) and parks beyond it.
- A gale (2.7) up a shaft from the hall to the gallery. It blows while the foot plate is held
  (the plate sits in a little always-on gust, strength 2, so Fire, Water and Air hover above it
  and never touch it: only the crate holds it) or while Air touches the turbine beyond G.
- Gallery: a water pool under a one-tile roof (no riders, no gliding), then a three-tall gate G
  over a sludge sill (nobody can hold it with a head), then the exit room with Water's freeze pad
  (for the pool) and Air's turbine (for the gale).

## Roles
- Water: walks her own pool first, then holds the freeze pad so the others can cross.
- Air: crosses on the ice, then keeps the gale on from the turbine so the crate can be freed.
- Fire: holds P for the other two (he is the one who goes last), then moves the crate from the
  gale foot to the belt, cuts the fuse to length, and runs: gale, ice, gate.

## Forced order and why
- Air cannot be last: her way up is the gale, which then needs the crate on the foot plate, and
  the crate is also needed as the fuse; the other key to the gale is her own turbine upstairs.
- Water cannot be last (the plausible wrong plan: "she walks her own pool, she needs nobody"):
  then Fire and Air cross first, and both need the pool frozen, from a pad beyond the gate.
- So Fire is last, Water first, Air second.

## Twist
The crate that is holding the gale everybody rides must be taken off it while Fire still needs the
gale — only safe once Air is upstairs on the turbine. And it is spent as a fuse, not a weight.

## Motor
One precision moment: Fire's run from the fuse to the gate inside the crate's dwell on P. The belt
is only long enough to give him a few seconds of slack at most; the window must be >= 1.5 s from
the worst natural place (crate set at the far end). Retry in place: the crate parks past P at the
belt end; push it back and try again. Nothing kills on the way (sludge only under G, jumped).

## Length plan
Phase 1: crate onto the gale foot. Phase 2: Fire on P, Water up and through, onto the pad. Phase 3:
Air up over the ice, through, onto the turbine. Phase 4: Fire frees the crate, sets the fuse, runs.
Aim 30+ s.

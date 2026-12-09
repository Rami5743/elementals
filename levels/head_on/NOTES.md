# Head-On (`head_on`) — Fire + Water + Earth + Air

**Introduces:** a crawl one tile high whose two ends each open only from the far bank, on two
clocks that nobody can press again while they run, so every crossing takes all four players, and
the two who cross run at each other down a tunnel where nobody can pass anybody, except at one
single-body loft.

## The intended solution

Two halls joined by a crawl one tile high. Its floor is a belt running east (1.5 px a tick) except
under the loft column in the middle. The west mouth (`gw`, x=15) opens only while both **east**
clocks run; the east mouth (`ge`, x=27) only while both **west** clocks run. Over the middle of
the crawl a shaft one tile wide (x=19) rises into a loft one body wide (x=20).

**The clocks.** Each bank has two timed buttons (640 ticks, 10.7 s), each at the dead end of a
pocket one tile high whose floor is a belt the button itself runs, at 6 px a tick: faster than
anyone walks (Air 3.4). Pressing sweeps the presser out of the pocket at once, and nobody gets
back in (nobody jumps under a one-tile roof, nobody walks against 6 px a tick) until the clock has
run out and the belt stops. So a clock runs exactly once per press and is renewed by nobody. One
pocket on each bank goes into the outer wall under the home ledge (`bw1`, `be2`); the other sits
over the crawl's mouth and is reached from a one-tile landing (`bw2`, `be1`): the runner's, since
it is the nearer.

**The keys.** Air's home is a ledge in the west hall behind a latched door that wants two inputs
at once: a plate at the top of a shaft over the east hall, which only Air reaches (a draught of
0.9 fills the shaft and lifts nobody else), and **a torch beside the shaft, which only Fire
lights** (it stays lit). Earth's home is a ledge in the east hall; his key is a heavy plate at the
bottom of a pit in the west hall, **lidded with a fire wall that only Water puts out**. Fire's exit is in the east hall, Water's in the west. Fire and Air start west, Water and
Earth east.

1. **Window 1: Fire east, Water west.** All four stand in their pockets and press together (Fire
   over the west mouth, Air in the west wall, Water over the east mouth, Earth in the east wall).
   Fire runs in, hops up the shaft into the loft; Water walks under him, against the belt, and out
   west. Fire drops and rides the belt out east. **Fire jumps up and lights the torch; Water puts
   out the fire wall with a touch and drops into the pit under it**, and climbs out. Gems.
2. **Window 2: Air east, Earth west.** West: Air (over the mouth) and Water; east: Earth (over the
   mouth) and Fire. Air waits in the loft while Earth walks under: the slow run of the level. Air
   jumps into the draught, rides it up to her plate while the torch burns (her home in the west
   latches open, and her gem is on the way up) and steers out of it to come down; Earth drops into
   his pit and stands on the plate (his home in the east latches open). Gems.
3. **Window 3: Earth east, Air west.** West: Earth (over the mouth) and Water; east: Air (over the
   mouth) and Fire. Earth hops up into the loft, Air walks under. Air jumps up onto her ledge,
   Earth onto his; Fire and Water step into their exits.

Recorded solution: 40.8 s (2448 ticks). Par 85 s.

## Why each player is needed

- **Every opening takes all four.** Each mouth needs both clocks on the far bank, and a clock is
  pressed once per run, so each window wants two presses on each bank, and the two who cross are
  two of the four. `check`'s idle test confirms the recorded play fails with any one player in
  their door.
- **Fire** is the only one who lights the torch Air's home needs, so Fire must be on the east bank
  before Air's key counts: that is why Fire and Water cross first.
- **Water** is the only one who puts out the fire wall over Earth's plate, so Water must be on the
  west bank before Earth can take his.
- **Air** is the only one the draught lifts to her plate; it opens her home, so she crosses east
  and back.
- **Earth** is the only one heavy enough for the plate (a heavy plate); it opens his home, so he
  crosses west and back, and the west-bound run against the belt is his, the slowest of the level.

## The insight

Nobody can open a door for themselves: the door you go out through was opened by the people you
are walking towards, and they cannot hold it open longer by pressing again. So a crossing is an
exchange, the two who exchange meet head-on in a tunnel where nobody passes anybody, and the one
who reaches the loft first hops up and waits. And the keys are the wrong way round: Air's and
Earth's are interlocked with Fire's and Water's (a torch only Fire lights, a fire wall only Water
puts out, each on the far bank from where Fire and Water start), so the pair that looks least
needed goes first.

## The motor challenge, measured

Clock 640 ticks. From the press to each runner clearing their far mouth (probe: the recorded
solution, press tick to the runner's body clearing the door, scratch script not kept):

| window | runner | needs | slack |
|---|---|---|---|
| 1 | Water west | 353 | 287 (4.8 s) |
| 1 | Fire east | 372 | 268 (4.5 s) |
| 2 | Air east (waits in the loft for Earth) | 506 | 134 (2.2 s) |
| 2 | **Earth west** | 525 | **115 (1.9 s)** |
| 3 | Air west | 321 | 319 (5.3 s) |
| 3 | Earth east | 358 | 282 (4.7 s) |

The tight run is Earth's in window 2, against the belt, with Air waiting in the loft and leaving
only after him: 1.9 s spare for a pair who leave at once. The press itself must be together: a
mouth closes when the earlier of its two clocks runs out, so a presser one second late takes one
second off everybody. Mashing Interact against a pocket's belt right after the press gains 8 ticks
at most (the presser is still being carried off the button), then nothing (recovery 4).

## Likely failures and how players recover

All proved in `recovery.mjs` (each plays the mistake and then wins):

1. **A runner is late and the mouths shut with runners in the crawl.** Nothing hurts; the belt
   holds the west-bound one against the door. The clocks cannot be renewed, so the bank waits for
   them to run out; then the one player left on each bank presses both of its clocks alone (a
   shorter window, enough for the few tiles left). Earth dawdles 200 ticks by the loft in window
   2: shut in, won at 50.3 s instead of 40.8 s. It costs a clock, never the level.
2. **Someone presses alone before the others are ready.** Their clock runs out with nobody through
   and they cannot press it again until it has; the four press together afterwards (+11.5 s).
3. **A presser follows a runner into the crawl.** They meet the other runner face to face with no
   loft for them and back out ahead of them; the window still serves the runners.
4. **Someone tries to keep a clock alive** by walking back into the pocket and pressing: the belt
   carries them off the button and they never get back; the clock runs out 8 ticks late.
5. **The natural wrong order: Air and Earth go first**, because their keys are what makes anyone
   cross. Air's plate does nothing while the torch is dark, Earth's is under fire. Nothing is
   lost: the banks are still two and two, Fire and Water cross in the second window, the keys are
   taken on the far banks Air and Earth already stand on, and the third window is the usual one
   (40.8 s: the same three windows in another order).
- **The keys latch** (the homes stay open), the torch stays lit, the fire wall never comes back,
  and there is no death anywhere on the map: no liquids, no drops higher than a ledge. Earth's pit
  is two tiles deep and everyone climbs out of it, Earth included (64 px against his 76 px jump);
  the draught lifts only Air, and she steers out of it into the dry half of the shaft to come down.

## Shortcuts that were closed

- **Keeping a clock alive (the old relief valve).** A timed button pressed while it runs restarts
  it, so in the first version a bank could hold a mouth open for ever. Now every button sits behind
  its own belt; recovery 4 proves the clock runs out on time with someone mashing at it.
- **Two windows instead of three: two runners each way at once.** The only order that could save a
  window is Fire and Air east with Water and Earth west in the first window (Fire must be east
  before Air's key, Water west before Earth's), and the loft holds one. Both ways of doing it are
  shortcut scripts that `check` runs and that fail on the clock:
  - *the second east-bound (Air) waits outside the west mouth* until both west-bound runners are
    out of the one-tile approach (x=8..14) behind it: Earth is not out until about 730 ticks
    after the press, and both mouths shut at 640 with Air at x=14, twelve tiles short of the east
    mouth. The west mouth sits seven tiles inside the hall's rock for exactly this reason: that
    approach costs a single west-bound runner nothing (the clock only has to last until they pass
    the door) and costs the doubled crossing about 200 ticks.
  - *a west-bound runner (Earth) waits in the loft* and Water waits in the east hall until Fire and
    Air are out: they are out about 540 ticks after the press, and the mouths shut with Water
    fifteen tiles short of the west mouth.
- **Air riding a head in the loft.** The shaft's roof is one row lower than the loft's (rock at
  x=19 row 13), so anyone in the shaft has their feet no higher than 476 px, and the loft
  occupant's head is at 450 px: nobody gets on top of them. Earth still makes the loft (his feet
  reach 478 px over a 480 px floor).
- **Passing without the loft.** The crawl is one tile high: nobody jumps, nobody stands on a head,
  nobody passes. Shortcut script: Fire and Water run straight at each other and stick.
- **A light player on Earth's key.** The plate is heavy (mass 2); only Earth holds it, and it sits
  on rock at the bottom of its pit.
- **Somebody else on Air's key.** The plate hangs at the top of a shaft four tiles over the hall
  floor; a 0.9 draught lifts only Air, and no jump, from the floor or a head, reaches it.
- **Holding a mouth open with a body.** A mouth door is one tile tall in a one-tile tunnel:
  whoever it rests on fills the tunnel. `check` lists no `?` notes for this level.
- **Getting round.** The two halls are sealed rock apart from the crawl; the pockets over the
  mouths are dead ends.

Not closed, and fair: one player can press both clocks of a bank alone (as the recovery does). It
is slower (about 120 ticks between the presses), which leaves Earth's window-2 run without its
slack, and it does not save anybody: every player still has a crossing only they can make.

## Review checklist, items 12–16

- **12, a gate held open with a head:** `check` lists no `?` note. The mouths are one tile tall in
  a one-tile tunnel (whoever holds one fills the tunnel); the homes latch, so holding them skips
  nothing; the fire wall is a lid, not a gate.
- **13, a rider where only the carrier should go:** nobody rides a head in the crawl or the
  pockets (one tile high), nobody gets onto the loft occupant (the shaft's lower roof, above), and
  the draught lifts nobody carrying anybody (0.9 lifts Air alone).
- **14, plates on one-way ledges:** there are no one-way tiles. Earth's heavy plate stands on rock
  at the bottom of its pit; Air's plate hangs at the top of the draught's shaft, where only Air,
  riding the draught, reaches it, which is the point (no jump from the floor or a head gets there).
- **15, too long or too abstract:** 40.8 s, three windows, each a press together and a meeting in
  the crawl, with the torch, the fire wall and the two keys between. The clocks are buttons and
  belts the campaign already uses.
- **16, nothing to do but the solution:** the wrong first ideas are natural and fail for stated
  reasons: sending Air and Earth first (their keys are what makes anyone cross; recovery 5),
  doubling up to save a window (two shortcut scripts, the clock), and pressing again to buy time
  (the pocket's belt; recovery 4).

## Kinship with the campaign

No campaign level I know of runs two players at each other through a shared tunnel. The closest
idea in this repo is `gate-held-from-both-banks` (Gate held from both banks: two holders, one on
each bank, and a third crosses); here nobody holds anything, the clocks are pressed once and left,
and the point is the exchange: the door out is always opened by the person you are about to meet
head-on. Two ideas are invented here: `far-bank-clocks-send-the-crossers-head-on` (the spine) and
`clock-sweeps-its-presser-out` (a timed button that its own belt makes unrenewable). The belt in
the crawl that makes west the slow way is an ingredient (`belt-filter`-like), not the idea.

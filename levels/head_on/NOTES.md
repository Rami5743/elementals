# Head-On (`head_on`) — Fire + Water + Earth + Air

**Introduces:** a crawl one tile high whose two ends each open only from the far bank, on two
timed buttons at once, so every crossing takes all four players, and the two who cross run at
each other down a tunnel where nobody can pass anybody, except at one single-body loft.

## The intended solution

The map is two halls joined by a 22-tile crawl, one tile high. Its floor is a belt running east
(1.5 px a tick), except under the loft column in the middle. The west mouth (`gw`) opens only
while both **east** buttons run; the east mouth (`ge`) only while both **west** buttons run
(timed, 780 ticks each). Over the middle of the crawl a column rises into a loft one body wide.

Air's home is a ledge in the west hall behind a latched door; its key is the turbine in the nook
under Earth's ledge in the east hall. Earth's home is the east ledge; his key is the heavy plate
in the nook under Air's ledge in the west hall. Fire's exit is in the east hall, Water's in the
west hall. Fire and Air start west, Water and Earth east.

1. **Window 1 (Air out, Earth out).** All four stand at a button and press together. Air (at the
   button by the west mouth) runs in, hops up into the loft; Earth, who left the east mouth at
   once, walks under it, against the belt, and out west. Air drops and rides the belt out east.
   Air touches the turbine (its home in the west latches open), Earth stands on the heavy plate
   (his home in the east latches open). Gems: Air hops for its gem by the east buttons, Earth for
   his on the way to the plate.
2. **Window 2 (Fire east, Water west).** West: Earth and Fire press; east: Air and Water. Fire
   runs in and hops into the loft, Water walks under against the belt. Fire takes his gem in the
   east hall, Water hers in the west hall.
3. **Window 3 (Earth home, Air home).** West: Earth (near button) and Water; east: Air (near
   button) and Fire. Earth runs in and hops into the loft (a full jump for him), Air walks under,
   west, against the belt. Air jumps up onto its ledge, Earth onto his; Fire and Water step into
   their exits.

Recorded solution: 32.9 s. Par 70 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Every opening takes all four.** Each mouth needs both buttons on the far bank at once, so
  every window needs two people on each bank pressing, and someone on each side to cross.
  `check`'s idle test confirms the recorded play fails with any one player standing in their door.
- **Air** is the only one who can turn its key (the turbine), so Air has to cross east and back.
- **Earth** is the only one heavy enough for his key (a heavy plate), so Earth crosses west and
  back; the shortcut script where Fire stands on the plate instead proves the door stays shut.
- **Fire and Water** each cross once (their exits are on the far bank) and are the second pair of
  hands on whichever bank Air and Earth have just left. Without them a bank has one presser.

## The insight

Nobody can open a door for themselves: the door you go out through was opened by the people you
are walking towards. So a crossing is never one person, it is an exchange, and the two who
exchange have to meet in the middle of a tunnel built so that nobody can pass anybody. The one who
gets to the loft first hops up and waits; the other walks under. Air and Earth have keys on the
wrong side of the map, so the opening exchange is the two of them, and the last one is too.

## The motor challenge, measured

The clocks start when the four press together. The tight run is **Earth going west in window 1**,
against the belt: measured from the press to Earth clearing the west mouth, 667 ticks of the
780, i.e. **113 ticks (1.9 s) of slack** for a player who leaves at once. The other runs are
loose: window 2, 359 ticks (6.0 s) for Water; window 3, 409 ticks (6.8 s) for Air. (Probe:
`--trace 1` of the recorded solution, press tick to each runner's exit, scratch script not kept
in the level folder.) Earth going east in window 3 is fast (the belt helps), so the only
precision is Earth's first run, plus the press itself: all four should press within a second or
so of each other, since each mouth closes when the EARLIER of its two buttons runs out.

## Likely failures and how players recover

All proved in `recovery.mjs` (each plays the mistake and then wins):

- **A runner is late and the mouth shuts with them in the crawl.** Nothing hurts; the belt just
  holds them against the door. Whoever is on the far bank presses both buttons there again and
  the mouth reopens (recovery 1: Earth dawdles, Water re-presses both east buttons, 36.8 s).
- **Someone presses alone too early.** The clock runs out with nobody through; press again
  together (recovery 2, 39.7 s).
- **A presser follows their runner into the crawl.** They meet the other runner face to face
  with no loft for them, back out (against or with the belt), and the window still serves the
  runners (recovery 3, 33.2 s).
- **Air and Earth's keys are latched**, so nothing done on the keys can be undone, and the homes
  stay open once opened. There is no death anywhere on the map: no liquids, no sludge, no drops
  higher than a ledge.

## Shortcuts that were closed

- **A light player on Earth's key.** The plate is heavy (mass 2); only Earth holds it. Shortcut
  script: Fire stands on it, Earth climbs straight to his ledge; the door stays shut.
- **Passing without the loft.** The crawl is one tile high: nobody jumps, nobody stands on a head,
  nobody passes. Shortcut script: Air and Earth run straight at each other and stick.
- **Holding a mouth open with a body.** A mouth door is one tile tall in a one-tile tunnel:
  whoever it rests on fills the tunnel, so nobody can follow them through. `check` lists no `?`
  notes for this level.
- **Air flying round, or anybody over the top.** The two halls are sealed rock apart from the
  crawl.

Not closed, on purpose: a player left on a bank may keep the clocks alive by pressing both of
that bank's buttons again and again (a running timed button restarts when pressed). That is the
relief valve that makes a late runner cost time rather than the level, and it costs the team
that player's attention. A team that pulls off two runners each way through one window (one up in
the loft, the second east-bound waiting outside the west mouth until both west-bound runners
are out) can save a window; it is much harder than the intended three.

## Kinship with the campaign

No campaign level I know of runs two players at each other through a shared tunnel. The closest
idea in this repo is `gate-held-from-both-banks` (Gate held from both banks: two holders, one on
each bank, and a third crosses); here nobody holds anything, the clocks are pressed and left, and
the point is the exchange: the door out is always opened by the person you are about to meet
head-on. The belt that makes west the slow way is an ingredient (`belt-filter`-like), not the idea.
I tried to invent the idea outright and did: `far-bank-clocks-send-the-crossers-head-on`.

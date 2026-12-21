# Fuse Box (`fuse_box`): Fire + Water + Air

**Introduces:** a fuse lake made into an airlock. Water's pad opens the lake's near door and shuts
the far one, and the ice goes out like a fuse the moment she steps off it. So Water, whose pad is
outside the far door, can never let herself in. Somebody has to hold a second key from inside the
lake, and the last crossing is run backwards, into the thaw (`freezer-cannot-let-herself-in`,
coined here; `thaw-runs-like-a-fuse` is new at three players).

Motor challenge: **on**. There is one precision moment, the run home, and two generous timed
runs before it. Measured numbers are under *Timing* below.

## The map

- **West hall** (x 1 to 9): Fire and Air start here, and all three exits are here. A save point
  stands by the near door.
- **The lake**: a tunnel one tile high from x 10 to 34 over eight two-tile water pools (x 12 to
  27). The pools are on Water's freeze pad, with thaw times of 300, 330 … 510 ticks from west to
  east, so after she steps off, the ice goes out from the near end eastward at about 2.1 px a
  tick, slower than anyone walks.
- **Near door** (x 10 to 11): a wide door, open only while nobody is on Water's pad (inverted).
- **The refuge** (x 28 to 30): dry rock at the lake's east end. Then the **ice plug** at x 31,
  standing on a wooden ledge. Under the ledge is a one-tile **pit of void mist** with Air's
  **turbine** in it. Past the plug is water (x 32), then the **far door** (x 33 to 34, wide, over
  water). It is open while Water is on her pad *or* while the turbine runs (150 ticks of run-down
  after Air leaves it).
- **Far bank** (x 35 to 38): Water's own water, where she starts. Her pad shares its tile with a
  plate (the plate drives the doors, the pad freezes the pools) over the basin at x 38, so only
  Water can hold it.

## The intended solution

1. **Water stands on her pad.** The lake freezes, the near door shuts and the far door opens.
   Nobody can use the far door: it opens onto water.
2. **Fire waits at the near door, and Water steps off.** The near door opens and the thaw starts at
   Fire's end. He runs the lake ahead of it to the refuge and melts the plug.
3. **Fire has to go back.** Past the plug there is only the ledge over Air's pit (dropping in would
   drown him in mist) and then water. Nobody passes anybody in the tunnel, so while he is in, Air
   can never reach her pit. Water stands on her pad again, the lake refreezes, and Fire walks back
   to the near door.
4. **Water steps off again.** The near door opens: Fire comes out, and Air goes in past him in the
   hall, ahead of the new thaw. She runs to the ledge and drops into her pit, onto the turbine.
5. **Water stands on her pad a third time**, so the lake is ice for the run home.
6. **The run home.** Water steps off. The near door opens and the thaw starts at the **near** end,
   the end Air has to reach. Air jumps out of her pit (her turbine now runs down for 150 ticks
   and holds the far door open) and sprints home into the ice going out. Water walks off her pad,
   through the far door the turbine is holding and into the lake behind Air. The lake is only
   water to her.
7. Everyone goes home: Air, Fire and Water to their doors in the west hall.

The recorded solution takes **20.3 s** (par 45 s, 2× rounded up to 2700 ticks). Gems: Air's is high
in the west hall (a jump at the start), Water's is over her own water (a jump before she first sits
down), and Fire's is over the exits (a jump on his way home).

## Why each player is needed

- **Water** is the only one who freezes the lake, and the only one who can stand where her pad is
  (a basin of water on a bank of water). Without her nobody crosses at all.
- **Fire** is the only one who melts the plug that seals Air's pit. Without him the turbine is out
  of reach, Water can never be let in, and she cannot get home.
- **Air** is the only one who can work the turbine (turbines are Air's) and the only one who can
  stand in the pit (void mist is her floor). The turbine is the only key to the far door that
  works while nobody is on the pad, which is the only way Water ever gets into the lake.

`check` confirms each one: the level can't be finished while any one of them waits at their exit.

## The insight

Water can't let herself in. Her pad opens the far door only while she stands on it, and the far
door shuts the moment she steps off. So the runners don't cross for themselves: they cross to
fetch her, and the last crossing has to be made backwards, with Air at the turbine. Under it sits
a smaller point about order: the one who melts the ice in front of the pit is then standing over
the pit, so Fire has to go in, come out, and send Air in after him.

## The difficulty bar (`references/difficulty.md`)

- **Steps that depend on each other:** freeze → release (Fire in) → melt → freeze → Fire back →
  release (Fire out, Air in) → Air into the pit → freeze → release (sprint, dive) → home. That is
  ten steps, each impossible before the one ahead of it.
- **States:** the plug standing; the plug gone with Fire inside; Air in the pit with Fire home;
  Water in the lake.
- **Two mechanisms that interact:** the pad (the airlock and its fuse) and the turbine (a second
  key to the far door, only from inside). The pad decides when the lake can be entered; the
  turbine decides whether Water can follow.
- **Interlock:** each release costs the ice. Fire's trip in buys nothing for himself and has to
  be undone, and the last release starts the thaw at the very end Air has to reach.
- **Counter-intuitive step:** the way home opens only when Water lets go of the ice, so the run
  home is made into a thaw that starts where you are heading. And Fire's first trip is wasted on
  purpose: he goes in only to come straight back out.
- **One resource, several claims:** the pad's three releases (Fire in; Fire out and Air in; the run
  home), and the one cell in front of the pit, which both the melter and the turbine-keeper need.
- **Two plausible wrong plans:** see below.
- **Forced, unreadable order:** the map shows a plug and a turbine. It does not show that whoever
  melts the plug ends up standing over the pit, or that Water can't follow anyone in.

## Timing (motor on)

Measured by delaying each move in the recorded solution:

- **The run home (the one precision moment).** It begins when Water steps off her pad for the last
  time, and two players have a window at once. Air can leave the pit up to about **100 ticks
  (1.7 s)** late and still beat the thaw to the near door (at 110 she drowns). Water can leave
  her bank up to about **100 ticks (1.7 s)** late and still reach the far door while the turbine
  holds it (at 110 it has shut, which strands her but doesn't kill her; see recovery).
- **The outbound runs** (Fire's first, Air's second): the near door opens 16 ticks after the
  release, and the first pool thaws 300 ticks after it. A runner at the door needs about 50 ticks
  to clear it, so there are **about 3.8 s** to set off. Someone who waits longer can see the ice
  is gone and doesn't step in; Water simply freezes the lake again.
- **Synchronisation:** none tighter than these. Water's release and Air's jump out of the pit
  happen together, but the run-down gives Water a 1.7 s window either way.

A late sprint is the only timing failure that kills. Air doesn't have to take that risk. If she
sees she is late she can stay in her pit (the refuge and the pit are dry), and the turbine she is
standing on keeps the far door open, so Water walks back out to her pad, freezes the lake again,
and they repeat the last step. A save point stands in the west hall, where the sprint ends.

## Likely failures and how players recover

All of these are scripted in `recovery.mjs`, and each one is won with no deaths:

1. **Fire and Air go in together** (the obvious plan). After the melt Fire is on the ledge over
   the pit and Air is behind him, and neither can pass. Water freezes the lake again, both walk
   back out, and Air goes in alone. Cost: about 2 s.
2. **Air goes in first** because she is the fastest. She meets the plug, which only Fire can melt.
   Water freezes the lake again, both walk back out, and Fire goes first. Cost: about 10 s.
3. **Water lets go before Fire is at the door.** The ice goes out with nobody on it, and she
   freezes it again.
4. **Water dives in too late.** The turbine has run down and the far door shuts in front of her,
   with Fire and Air already home. Air goes back for her: Water freezes and lets go to let Air in,
   Air drops into the pit, and they repeat the run home.
5. **Air is too late to run.** She stays in her pit. Water, who has already dived in, walks back
   out through the far door the turbine holds and freezes the lake again.

There is no soft-lock. The far bank and the far doorway are water, so Fire and Air can never be
stranded on the far side. Water can always reach her pad from the far bank, and from inside the
lake whenever Air is on the turbine. A runner on the lake can always walk back on a refreeze.

## Shortcuts that were closed

Each is a script in `solution.mjs` (`shortcuts`), and `check` reports each one failing for the
reason given:

- **Fire and Air go in together.** Air can't reach the pit while Fire stands on the ledge, and Fire
  has nowhere else to stand. `check`: the far door never opens for Water. Two earlier versions
  of the end of the tunnel let this through. In one, the turbine hung in a notch over the last
  cell: Fire hopped up into it, Air slipped under him and spun the turbine. In the other, it stood
  on the floor at the end of the tunnel: Air pressed against Fire on its tile touches it by 5 px.
  The pit under the ledge, with water beyond, closes both: the turbine is a tile below anyone in
  the tunnel.
- **Fire parks in the open far doorway.** In an earlier version the far door stood on rock, and
  while Water held her pad Fire could step into the doorway and leave the turbine cell to Air.
  The doorway is now over water.
- **Air never goes in.** Once the plug is gone, Water holds her pad and then runs for the far door.
  It closes in 16 ticks and she is 4 tiles away. `check`: Water is shut out at x 35.3.
- **Air goes in first.** She meets the plug. `check`: not completed.
- **Holding a door with a head.** Both mouths are wide doors (2×1) in a one-tile tunnel, and `check`
  reports no gate that can be held.
- **Riding a partner.** Nobody rides anybody in a one-tile tunnel, and the only place one could
  ride Water (her bank) leads nowhere.
- **Pulsing the pad.** Water can step off and straight back on to let a runner in without a race.
  That is allowed and skips nothing: it only changes who times what. The run home can't be
  pulsed, because Water is in the lake by then.

## Length

The level ends at 20.3 s, under 30. It was designed for 30, with the run home as the phase beyond
the core: crossing out, then crossing back against the thaw. Further phases tried and dropped:

- **Water starting in the west hall, with her own water channel to the far bank.** It would add
  about 6 s, all of it walking: the channel has no decision in it.
- **A second airlock upstairs for the way home, keyed by a torch only Fire lights.** It repeats the
  same insight with a different key (padding, item 8 of the review checklist), and a latched
  torch would turn that lake into a plain fuse lake.
- **A notch version where both runners went in together** was shorter, and it was a hole, not a
  phase (see above).

The two-trip structure (Fire in and out, then Air in) is the extra phase that survived.

## Kinship with the campaign

The nearest campaign level is **Tidewater** (one freeze pad, two pools that take turns: one
freezes as the other thaws). Both turn one pad into two opposite effects. In Tidewater, those
effects are two floors to stand on. Here they are two doors of one lake, plus a thaw that burns
like a fuse, and the puzzle is about who can be let in at all. **Thin Ice** shares the ice bridge,
but nothing about the airlock or the key held from inside. Across counts, the 2-player
**Slow Match** has the fuse lake itself. It has no airlock and no stranded freezer, and its runs
always go with the thaw, never into it.

## Review checklist (`references/review-checklist.md`)

1. Campaign idea? No: see Kinship. 2. One barrier per element? There is one element barrier, the
   plug, and it is part of the mechanism: whoever melts it ends up over the pit. 3. Order forced?
   Yes; the three shortcut scripts and recoveries 1 and 2 cover the alternatives. 4. Hidden rule?
   The doors' wiring shows on their badges, and the sign says the pad opens one end and shuts the
   other. The "nobody passes" rule is visible: the tunnel is one tile high. 5. A quirk as the whole
   level? No. 6. Interchangeable roles? No: pad, plug and turbine are one element each, and each
   floor (water, mist) belongs to one element. 7. Bookkeeping? One pad, two doors and one turbine.
   8. Padding? No phase is travel alone (see Length). 9. Demanding ending with no retry? The run
   home can be retried in place (recovery 5). 10. A gem each? Yes. 11. Campaign name? "Fuse Box"
   is not one (audit checks). 12. Gates held with a head? Both are wide doors; `check` lists none.
   13. Riders? None possible in the tunnel. 14. Plate on a one-way ledge? Only the pit's ledge is
   wooden, and there is no plate on it. 15. Too long or abstract? No: 20 s. 16. Only one plan? No:
   two natural wrong plans, both recoverable.

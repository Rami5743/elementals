# Before you publish: would this level get into the game?

The game's author reviews this repository's levels and ports some of them into the campaign. A
level that `check` and `novelty.mjs` both pass can still be one that would not be taken, and the
reasons repeat. These are those reasons, as design rules. Go through them once the level passes
`check`, before NOTES.md is final, and answer each in a line to yourself. A "yes" to any of the
first group is a reason to change the level, not to argue for it in the notes.

## What gets a level left out

1. **The idea is a campaign level's idea.** The most common reason by far, and not the same thing as
   a novelty fail: `novelty.mjs` compares idea *tags*, the reader compares *what you do*, and
   "the campaign" is everything in the game, this repository's own ported levels included
   (item 17). "Carry a
   boulder on your head and let a low roof scrape it off", "a balance beam you ride by taking weight
   off your pan", "a button that drops whoever presses it" — if the action a player performs to
   solve the level is one a campaign level is built on, the level is that level again, whatever it
   is tagged. Read the campaign entries in `catalog/LEVELS.md` for the mechanism you use, name the
   nearest in NOTES.md's *Kinship with the campaign*, and say what a player does here that they do
   there not. If the honest answer is "the same thing, in a new room", it is not a level yet.

2. **One barrier per element — a checklist, not a puzzle.** Each player clears their own obstacle and
   meets the others at the exit. `tools/audit.mjs` already fails more than one element barrier; the
   reader rejects the shape even when the barriers are disguised as doors or plates.

3. **The order is not forced.** The design says "first A, then B", and a group can do B first, or both
   at once. Seen in practice:
   - three players were meant to pass two timed windows one after another, and all three fit
     through the first;
   - a player rode up a lift *beside* the cargo it was meant to carry alone, and skipped the ordering
     the level was about;
   - a boulder was meant to hold a plate, and the heavy player simply stood on the plate and stepped
     off when the others were through, so the boulder did nothing.

   For every object, ask: *can a player stand in for it?* For every window: *can two use it at once?*
   For every lift or carrier: *can someone ride alongside?* Each "yes" needs a fix and a shortcut
   script that proves it (`shortcuts` in solution.mjs).

4. **The whole idea rests on a rule nobody can see.** A pulley that keeps counting a jumper until
   they land, one body pressing two adjacent plates: true in the simulation, invisible in play. A
   level built on such a rule is found by accident or not at all. Teach it — an earlier, safe beat
   where the rule shows itself, or a sign that names it — or build on something visible.

5. **A physics quirk is the whole level.** "A hop beats a belt too fast to walk against" is a fact,
   not a puzzle. If the level is the quirk plus a walk, there is nothing to solve.

6. **The roles are interchangeable.** Swap two of the players' elements in your head: if the
   solution is unchanged, those two are bodies, not elements. One such pair can be fine; a level
   where *every* role could be anyone (no liquids, no element-specific mechanism, just weights and
   levers) reads as element-blind.

7. **Bookkeeping instead of an idea.** Rows of numbered doors and levers, players kept in separate
   corridors, a circuit to trace. A level that is a wiring diagram is solved by reading, not by
   thinking about the world.

8. **Padding.** Solve time that is walking, waiting or re-climbing to a landing does not make a level
   harder; the reader notices that the 40 seconds are mostly travel. The time should come from
   phases of the puzzle.

9. **A demanding ending with no retry.** A motor beat at the end that cannot be tried again without
   restarting the level. Make it retryable (a looping lift, a button that can be pressed again, a
   way back up), or move it earlier.

10. **A player without a gem.** Three stars need every gem, so a player with no gem of their own can
    never earn the third (`tools/audit.mjs` fails this). One gem for two players is the same flaw.

11. **A campaign level's name.** Two levels with one name cannot be told apart in a player's list
    (`tools/audit.mjs` fails this too).

12. **A gate held open with a head.** The most common hole a playtest of these levels found — four
    of seven. Someone walks under a gate as it closes, it rests on their head, and the others file
    through behind them, so whatever was meant to open the gate for them (a torch, a stone, a
    second trip) is never needed. `check` now tries it for every gate and lists each one a body can
    hold as a `?` note: answer every note, in NOTES.md or with a shortcut script. The fixes that
    work: **sludge under the gate** — the holder can stand at its edge and still take the gate on
    their head, but nobody can get past them — which suits gates three tiles tall, not two; a gate
    in a **one-tile tunnel**, where nobody fits behind the holder; or a gate that never needs to
    close on anyone (a latch).

13. **A rider on a head goes where only the carrier should.** A player standing in their own
    liquid, or walking on it, ferries a partner across on their head; a carrier walks in under a
    shelf and the rider jumps up into what was meant for the carrier. Every place a carrier can
    go, ask what a rider on top could reach from there. A **one-tile-high passage** leaves no room
    for a rider; a post that reaches down to just above the carrier's head scrapes one off.

14. **A plate on a one-way ledge is pressed from below.** A player under the ledge jumps and their
    head passes up through it into the plate (measured: a light plate on `=` is held for 15 ticks
    by one jump; on rock, never). Stand plates on rock. And a shortcut script that tries this must
    watch the plate on every tick, not look once after each jump: a press that brief is missed.

15. **Too long, or too abstract.** Length is held against a level well before a minute: levels the
    game takes are solved in about 20 to 45 seconds, and a solve near 40 seconds or more is listed
    among a level's drawbacks whenever anything else about it is weak. Mostly waiting is the same
    complaint at any length. Mechanisms a player has never
    met in the campaign — gearing ratios, lever sequences that are a known logic puzzle — read as
    abstract, however clean the logic.

16. **Nothing to do but the solution.** A playtest's word for a level whose only plan is the right
    one: if a player cannot form a wrong idea first, there is nothing to discover.

17. **Your own earlier level, or tonight's sibling.** The reader compares a new level with
    everything already in the game, and that now includes well over a hundred levels ported from
    this repository — and with levels of *every* player count, not just its own. The novelty gate
    lets ideas cross player counts freely; the review does not: a three-player level whose action
    is a two-player level's action, ported a week earlier, is left out as a repeat. And when one
    review batch holds several new levels on the same idea, only the best of them is taken; the
    others are left out however good. So before settling on an idea, read what was built here in
    the last few weeks in all three counts (`catalog/LEVELS.md`, newest first), and if another
    session is building tonight, do not pick its idea. Being only a modest extension of a level
    already in the game is the commonest reason a level is left out.

18. **A timing beat at its heart.** A race inside one clock's run-down, two clocks to keep in
    order, a jump out of a stone's way at the right moment, done twice: each is counted against a
    level, and an old level's idea turned into a test of timing is a standard reason to leave one
    out. A motor beat that is taken has seconds of slack, is retryable, and is not the whole idea.

19. **A number nobody can read off the map.** A wall climbable only by one particular stack with a
    fraction of a tile to spare, a gap that one element clears by a few pixels: a solution that
    turns on such a height or distance is as hidden as an invisible rule (item 4). Players cannot
    see the margin, so they cannot plan for it. Build on margins of a tile or more.

20. **A part that is only a second way.** A backup key beside the main one, a machine that does
    what a head carry already does: try the level with each part removed, in your head and then in
    a copy with a script. If it still plays, the part is either padding or, often, hiding the
    better level — the route without it may ask for the real handover where the part asked only
    for a walk to a plate. Levels have been taken into the game only once such a part was cut out.
    If your own NOTES.md dismisses a route as a riskier variant of the intended one, build that one.

21. **"It only ever gets there one way", unproved.** A sentence in NOTES.md that an object can
    reach a place only by one carrier or one route is a claim, and the reader's playtest tests
    it. Objects change hands in more ways than they seem to — a stone worn on one head can be left
    on another (`references/engine-facts.md`, "Hats change heads"). Every such sentence gets a
    shortcut script that tries the other carrier.

22. **Many gates that can be held open.** Even when every `?` note is answered, a level with five
    or more of them reads as fragile and is marked down for it. Fewer gates, each in a one-tile
    tunnel or over sludge, beat many gates each with an argument in NOTES.md.

23. **A mistake that quietly ruins the run.** An object that can come to rest somewhere nobody can
    move it again (afloat out of everyone's reach, wedged in a shaft with no room behind it) and
    leaves the level unwinnable with nothing on screen saying so. A short level (about 25 s) may end
    in a dead end that follows visibly from the mistake that caused it, and that has been accepted
    to get a better ending; a stranded object in the middle of a long level has not.

## What gets a level taken

- **Nothing like it in the campaign** — the action itself is new, not just its combination.
- **A role for each element** that only that element can fill, ideally for a reason a player can
  state ("Water survives the fall and freezes the hall").
- **It only works with this many players**: a four-player level that is not a two-player level with
  two passengers.
- **The obvious plan is wrong** for a reason the player can see once they try it: you have to pull
  your own road out from under yourself, give up the good spot to get the other one, undo a move.
- **Mistakes are recoverable.** A way back, a lift that loops, a switch that can be thrown again.
- **A thin pair.** Fire + Air and Water + Air are the groups the campaign has fewest levels for; a
  good level for one of them is wanted more than an equally good one for Fire + Water. But two
  players as a whole is now the crowded count: the game has more two-player levels than three- or
  four-player ones, and that is where new levels most often turn out to be repeats. A two-player
  idea has to be plainly new.
- **Short and easy to read.** Brevity and a layout whose order a player sees at a glance are
  praised again and again in levels that were taken; intricacy is held against levels that were
  not, however clever.
- **Computer partners.** A solution written as `companions` (each player's steps) gives the level
  partners in the game's Solo mode, and every review counts which levels came with them. Most
  levels from here arrive with plain `scripts`, and their partners have to be written at the port.
- **Very element-specific**: a float that moves only for whoever stands in their own liquid beside
  it, a gate only one element's weight passes. The opposite of item 6.
- **A new kind of teamwork**, not a new switch: a fence whose only gap walks with the partner, a
  cell nobody can hold open for anyone (an anti-doorstop).

## What gets changed when a level is ported

Around a hundred and fifty levels from here are in the game, and comparing each with the version
that shipped shows what the author fixes on the way in. Do these yourself and the port has nothing
to fix. Ports now keep a level's own map, par and hints whenever they are sound, so what still gets
changed is what was missing or wrong:

- **Missing hints and roles are written.** A level with no hints, or a solution with no `roles`,
  gets them written at the port. Give every player a role, each **under 200 characters** (the
  game's limit for a step's text; longer ones are cut down).
- **The solution is translated as it is, so it must be clean.** No `process.env` switches, no
  measuring modes, no leftovers from probing: the game's step files may not read the environment,
  and such code is stripped. Read only state fields that exist — a misspelt field is `undefined`,
  and a wait on it ends at once or never, silently; one port found a wait that had never run.
- **Leftover replays are noticed.** A replay for a group the level no longer supports, from an
  earlier draft, stays in `replays/` until someone deletes it. Delete it when `supports` changes.
- **A part made pointless by a simpler route is cut, and the route becomes the solution** (item 20
  above). Where the part stood, rock fills every pocket an object could be pushed into and never
  pushed out of again: a shaft with no room behind the stone, a ledge's end against a wall.
- **A fix made here after a port is taken.** When a hole in an already-ported level was closed in
  this repository, with shortcut scripts that try the old trick and fail, the game took the new
  map, hints and solution at the next review. Fix holes here, and prove the fix.

- **Par is shortened to twice the solution.** Every one of them, 2.0× to 2.2× of the recorded
  solution, rounded up to whole seconds; levels here had shipped at 2.5× to 4×. Set
  `parTicks` to twice the solution's ticks, rounded up to the next 300 (`references/difficulty.md`).
- **Hints are written.** Every ported level carries three to five, shown one at a time to players
  who seem stuck. Write three: the first points at what to look at, the second names the mechanism,
  the third all but gives the order. Not one of them should be a restatement of the sign.
- **A latch can make its own key pointless.** A gate that latches open no longer needs the boulder
  on its plate, so the boulder the level was about can be walked away from. One port removed the
  latches for exactly that reason. For every `latch`, ask what still needs the thing that opened it.
- **A lift that carries the cargo carries a rider beside it.** A two-tile lift was cut to one tile so
  nobody could ride alongside the stone and skip the order. Size every carrier to its load.
- **What no longer has a job is removed.** A lever left over from an earlier draft, a sign repeating
  the obvious. If removing a thing changes nothing in the solution, remove it.
- **Values sitting on a threshold are moved off it.** A fan strength in one port was changed so that
  Fire could drop through the draught it was meant to drop through. Read `catalog/PHYSICS.md` and
  pick a value well inside the behaviour you want, never at its edge.
- **A gem on the walking path is not a reward.** The kit's own rule is that a gem rewards a small
  detour or a clever move. Put each one a short detour away from the solution, or behind a small
  extra move; a `neutral` gem, which anyone may take, is an option where it belongs to nobody in
  particular, and several ports gained one. `node tools/gem-spots.mjs <id>` finds detour spots and proves each.
- **Signs say what happens, plainly.** "It opens while the lift goes by, and only then" replaced a
  terser line. A sign is read once, mid-play: write it as a sentence a player would say aloud.
- **An ending that cannot be retried is eased.** A demanding last beat was made retryable before it
  shipped (see item 9 above).

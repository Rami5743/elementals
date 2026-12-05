# Before you publish: would this level get into the game?

The game's author reviews this repository's levels and ports some of them into the campaign. A
level that `check` and `novelty.mjs` both pass can still be one that would not be taken, and the
reasons repeat. These are those reasons, as design rules. Go through them once the level passes
`check`, before NOTES.md is final, and answer each in a line to yourself. A "yes" to any of the
first group is a reason to change the level, not to argue for it in the notes.

## What gets a level left out

1. **The idea is a campaign level's idea.** The most common reason by far, and not the same thing as
   a novelty fail: `novelty.mjs` compares idea *tags*, the reader compares *what you do*. "Carry a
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

## What gets a level taken

- **Nothing like it in the campaign** — the action itself is new, not just its combination.
- **A role for each element** that only that element can fill, ideally for a reason a player can
  state ("Water survives the fall and freezes the hall").
- **It only works with this many players**: a four-player level that is not a two-player level with
  two passengers.
- **The obvious plan is wrong** for a reason the player can see once they try it: you have to pull
  your own road out from under yourself, give up the good spot to get the other one, undo a move.
- **Mistakes are recoverable.** A way back, a lift that loops, a switch that can be thrown again.

## What gets changed when a level is ported

Twenty-eight levels from here are in the game, and comparing each with the version that shipped
shows what the author fixes on the way in. Do these yourself and the port has nothing to fix.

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

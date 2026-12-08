# Sky Key

**Introduces:** a heavy plate hung at the top of an updraft is a lock only Earth fits, and Earth only gets there standing on a flier's head; while the key hangs in the lock a gate far down the hall is open, and the one who started the wind has to run it.

Fire, Earth and Air. Motor challenge on: one run against a wind's run-down (gate 1 stands fully
open for 1.9 s, measured), retryable at once. The second round has a short dash with ample time.

## The level

Two rounds, one on each floor, built the same way and played the other way round.

- **Lower hall.** At the far left a one-tile shaft rises ten tiles from the hall, with a thermal
  (strength 1.54) in it and a **heavy plate** under its roof. The thermal runs for 270 ticks
  (4.5 s) after a **button** at x=19 is pressed. The heavy plate opens **gate 1** at x=30, at the
  far right of the hall, above a tile of sludge. Behind the gate a **toggle button** also opens it.
- **Grated stairwell** (x=33–38): three rows of one-way ledges up to the upper hall.
- **Upper hall.** A one-tile shaft at x=28, eleven tiles high, with a **gale** (2.7) that comes
  down into a one-tile pit below the hall floor, and a heavy plate under its roof. The gale is
  powered by a **turbine** at x=12 (Air only) and runs 130 ticks after Air leaves it. Its plate
  opens **gate 2** at x=10, above sludge. Behind it a toggle button and the three exits.

No wind lifts Earth, and no flier is heavy (a heavy plate reads the heaviest single body, mass 2
or more). So a lock is pressed only by **Earth standing on a flier's head**, carried up the shaft
until his head meets the roof, where his body sits in the plate. The thermal lifts Air with a
rider but not Fire (1.54 gives Fire no lift); the gale lifts Fire with a rider.

## The intended solution

1. Air stands in the foot of the thermal shaft, against the wall. Earth jumps onto Air's head.
   (Fire may take his gem on the way, a hop at x=23.)
2. Fire presses the button at x=19 and runs right. The stack rises (about 2.4 s), Earth's body
   enters the plate, gate 1 opens. Fire hops the sludge tile and is through. **The motor beat:**
   the gate is fully open from about 2.8 s to 4.7 s after the press; a straight run reaches it
   just before it opens, so the whole 1.9 s is slack.
3. The wind runs down, Air and Earth float back to the foot of the shaft, gate 1 shuts behind
   Fire. Fire presses the toggle at x=35: gate 1 opens for good.
4. Air and Earth come through (Earth takes his gem with a hop at x=12 on the way), and all three
   climb the gratings. Air goes first (taking its gem from the top grating at x=38) and walks to
   the turbine, hopping the gale pit.
5. Fire drops into the gale pit; Earth walks off the hall floor onto Fire's head (the pit walls
   hold them in line).
6. Air touches the turbine: the gale lifts Fire and Earth into the second lock, gate 2 opens. Air,
   who has waited on the turbine, dashes two tiles and hops through, then presses the toggle
   behind it.
7. The gale runs down, Fire and Earth sink back into the pit, climb out and walk home through
   gate 2.

Solution: 41.6 s with all three gems; par 85 s.

## Why each player is needed

- **Earth** is the key to both locks: the only heavy body. He never opens a gate he can use; he is
  always up the shaft when it is open.
- **Air** is the only body the thermal lifts with a rider, so Air must carry Earth in round one,
  and the only one who can turn the turbine, so Air must run in round two.
- **Fire** is the only one left to press the button and run gate 1 (Air and Earth are in the
  shaft), and the only one besides Air that the gale lifts with a rider, so he must carry Earth in
  round two while Air works the turbine.

Swap any two in your head and the plan breaks: Fire cannot fly in the thermal, Air cannot carry
and touch the turbine, Earth cannot be carried by anything except a flier.

## The insight

The key has to be *in the lock* while somebody else uses the door, and the door is a long way
from the lock. The wind decides who can carry the key; the switch that starts the wind decides who
has to run. Round one teaches "Air flies Earth, Fire runs"; round two looks the same and needs the
opposite, because only Air can wake the gale.

## Interlock and cost

Gate 1 shuts behind Fire when the wind dies and **strands Air and Earth** on the wrong side: the
opening was spent on the runner, and only he, from the far side, can open it again. Gate 2 does the
same to Fire and Earth, opened by Air.

## Plausible wrong plans

1. **Air presses the button itself and Fire waits at the gate.** Air has to run 16 tiles back to
   the shaft and Earth has to climb on before Air steps in: the 4.5 s wind is gone before Earth
   reaches the lock (proved by the first shortcut script).
2. **Upstairs, Air carries Earth again and Fire waits at gate 2.** Only Air can turn the turbine,
   and the gale stays on just 2.2 s after Air leaves it, less than the 16-tile run back to the
   shaft, before Earth has even climbed on (third shortcut script).
3. **Fire holds gate 1 on his head instead of pressing the toggle.** The gate stands over a tile
   of sludge, so whoever holds it stands at its edge and nobody can get past (second shortcut
   script: Earth falls in the sludge trying).

## Likely failures and how players recover

All proved by `node levels/sky_key/recovery.mjs` (each plays the mistake, then wins):

- **Fire misses the window.** The wind dies, the stack floats back down still stacked, gate 1
  shuts. Fire walks back to the button and presses again. Costs about 8 s.
- **Air starts the gale before Earth is on Fire.** Fire is blown to the top of the empty shaft.
  Air steps off the turbine, the gale runs down (2.2 s), Fire sinks back into the pit, Earth gets
  on, and they go again.
- **Fire presses the gate 1 toggle twice** and shuts it on the others; he presses again.
- Anyone who falls into the gale pit jumps out (it is two tiles deep). Nothing can be lost: there
  are no objects, the toggles can be pressed any number of times, and both winds can be restarted.

## Shortcuts that were closed

- **Holding a gate with a head** (`check`'s "?" note): both gates stand over a tile of sludge in a
  three-tile-high hall, so `check` lists no gate as holdable, and the second shortcut script proves
  it for gate 1.
- **Air starting the thermal itself**: the button is 16 tiles from the shaft and the wind lasts
  270 ticks; Air's run back plus Earth boarding plus the climb is longer (first shortcut script;
  measured: it still fails with a 340-tick wind, and the gate first opens for it at about 400).
- **Air carrying in the gale**: turbine 16 tiles from the shaft, run-down 130 ticks (third
  shortcut script).
- **Reaching a lock without the wind**: the plates are 10 and 11 tiles up one-tile shafts; a
  tower of three plus Earth's jump tops out far below.
- **Fire in the thermal**: 1.54 gives Fire no lift at all (catalog/PHYSICS.md).
- **Plates pressed from below**: both heavy plates hang in mid-air at the top of a shaft, directly
  under rock, with no one-way ledge anywhere near them; only a body inside the shaft reaches them,
  and the shaft tops lead nowhere, so a second rider (Fire on Air, Air on Fire) gains nothing.
- The `check` warning about jumping over gate 1 does not appear; the upper hall above it is behind
  three rows of rock.

## Kinship with the campaign

Nearest: **Chimney Sweep** (only a passenger on Air's head reaches the hatches in two fans) and
**Hoist** (a gale lifts Earth). In both the passenger rides up to *do* something up there and the
trip is the goal. Here the passenger is the key itself, the thing it unlocks is far away for
somebody else, and the trip only matters while it lasts: the action is the third player's run
against the wind's run-down. **Updraft** (l62) has a gale that blows for a few seconds and a long
climb; here nobody climbs anywhere, and the clock is on a door. The role swap between rounds
(the wind picks the carrier, the switch picks the runner) is not in any of them.

The novelty tool flags the core tag as close to Metronome's and Kissing Gate's (shared words
"gate", "earth", "while"). Metronome's gate is open while a stone swings; Kissing Gate is Earth
ferrying riders through a heavy gate. Neither has a key carried into a lock in the air, nor a
runner.

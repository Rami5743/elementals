# Meltwater Stair (`meltwater_stair`) — Fire + Water + Earth

**Introduces:** a shaft packed with ice is a lift that only goes down and only Fire drives: each
block under his feet melts after a third of a second and he drops onto the next, while a block he
walks into from the side melts alone and everything above it stays hanging
(`ice-sinks-only-under-fire`, coined here).

Motor challenge: on. There are exactly two moments of time pressure, and both are the same run:
press the timed button at the east end of the bottom hall and get through the gate by the foot of
the shaft before it shuts. The gate stays open 300 ticks (5 s) and the run is about 205 ticks for
Fire or Water, so the margin is about 1.5 s. Both runs can be retried at once: the button can
always be pressed again from the side it is on, and there is a second timed button on the far
side of the gate (`backclock`, just inside it) for anyone who went through too early.

## The intended solution

The map: Water and Earth start in the top-left hall with the **stone**; Fire starts in the
top-right hall behind the **wall door**. Between them, at the top of a one-tile-wide shaft, is a
one-tile **notch** with a heavy plate in it (`cork`), and the shaft below it is packed with twelve
blocks of ice down to the bottom hall. The plate holds the wall door open and the **gate home**
(in front of the three exits, bottom left, beyond a short lake). A drop at the east end of the top
hall leads into the **waist corridor**, one tile high, which touches the shaft two blocks below
the notch. In the bottom hall, the **run gate** stands between the foot of the shaft and the lake;
its timed button (`clock`) is at the far east end, and Water's **freeze pad** is on the east side
of the gate too, the wrong side of it.

1. **Earth pushes the stone into the notch.** It drops in and sits on the top block of ice, and
   now cannot be pushed out again: the plate is held for the rest of the level. The wall door and
   the gate home open.
2. **Fire drops into the waist corridor** (through his gem), walks to the shaft and leans on the
   ice. Only the block beside his body melts. The block above it, with the stone on it, stays
   hanging; the shaft is now cut in two.
3. **Fire steps onto the lower half and rides it down.** Each block he stands on melts in 20 ticks
   and drops him onto the next: ten blocks, five seconds, to the floor of the bottom hall.
   Meanwhile Earth and Water cross the notch (a hop over the stone), go through the wall door and
   drop into the waist corridor after him (Earth's gem is in it). The corridor is one tile high,
   so nobody passes anybody: Earth goes first.
4. **Fire runs east and presses the clock.** The run gate opens for five seconds. Earth drops down
   the empty shaft the moment Fire presses it, and walks west through the gate to the lake shore;
   Fire runs the whole hall back west and through it. (Time pressure 1.)
5. **Water stays behind.** She drops down the shaft once Fire is past and stands on the freeze
   pad, on the east side of the gate. The lake freezes; Earth and then Fire cross it, through the
   open gate home, to their exits.
6. **Water starts the clock herself** and runs the hall west through the gate before it shuts
   (time pressure 2), then wades the lake (it is her own liquid, and her gem is over it) home.

The recorded solution takes 30.3 s; par is 80 s.

## Why each player is needed

- **Earth** is the only one who can move the stone, and the stone has to be in the notch at the
  end: the gate home needs the plate held while all three stand in their exits. Earth can hold
  the plate himself, and that opens the wall door for Water, but the door shuts behind him the
  moment he climbs out to follow (scripted as a shortcut).
- **Fire** is the only one who can melt ice, so he is the only way into the bottom hall at all:
  the shaft is solid ice until he cuts it and rides it away. He is also the runner who starts the
  clock for the others, since he is the first one down.
- **Water** is the only one who can freeze the lake, and Fire and Earth can cross it no other
  way. Because her pad is on the far side of the run gate, she cannot go through with them.

## The insight

The stone has to sit on top of the ice for the whole level, and the only way into the bottom hall
is through that same ice. Both are true at once because ice melts only where Fire touches it:
from the waist corridor he takes out one block in the middle of the shaft, and the stone stays on
the hanging block above while he rides the rest down. The sign at the top says it in one line:
*Ice melts only where Fire touches it.*

The second, smaller insight is that the pad is on the wrong side of the gate: the one who holds
the lake frozen cannot go through with the others, and has to beat the clock alone afterwards.

## Likely failures and how players recover

- **Water goes through the gate with the others** (the natural thing in a five-second window).
  Nobody is on the pad, the lake is water, and Fire and Earth are stuck on the near shore. The
  `backclock` button on the west side of the gate opens it again from there; Water goes back,
  takes the pad, and runs it later. Costs one extra run.
- **Somebody misses the window.** Whoever is still east of the gate presses the clock again (Earth
  is slower, 2.6 px a tick, but still makes the 21 tiles in about 260 ticks). Anyone west of it can
  use `backclock`.
- **Earth stands in the notch instead of using the stone.** The wall door opens; Water can get
  through, but Earth cannot, because the door shuts behind him (a five-tile door closes in 40
  ticks, the run to it takes 75). He walks back and pushes the stone in. Costs a few seconds.
- **Earth walks onto the frozen lake while Water is off the pad.** The lake stays frozen 240 ticks
  after she steps off, which is plenty for a crossing, but a slow Earth can drown. That is a
  death, not a dead end: the lake and pad are both still there.
- **Fire steps off the sinking pillar before the bottom** (the shaft opens onto the bottom hall
  for its last four blocks). The stub of ice left in the shaft is three tiles high and walls the
  east half of the hall off from the west. Fire walks into the stub at floor level and it melts
  there and nowhere else, leaving a one-tile crawlway under the rest of it. That costs a third of
  a second and teaches the level's idea a second time.

Both recoveries above (Water through the gate with the others and back again by `backclock`;
Fire stepping off early and cutting the stub) were run as scripts while building and finish the
level, in 32.4 s and 29.9 s.
- **Fire takes the wrong block.** He cannot: the waist corridor is one tile high, so he cannot
  jump in it and his body only ever touches the block at its level, never the one carrying the
  stone. He never reaches the top of the stack from anywhere (the wall door is shut until the
  stone is in, and then the stone is on top), so the stack cannot be sunk from above.

## Shortcuts that were closed

- **Nobody holds the lake: everyone runs the gate together.** Fire and Earth try the lake and
  drown. Scripted as a shortcut (`check` reports `earth died` on the lake).
- **Earth is the cork.** Earth stands in the notch, Water goes through the wall door, Earth climbs
  out after her and the door has already shut. Scripted as a shortcut (`check` reports Earth
  stopped at the door, x=25.6).
- **Hopping the wall door or the run gate from a head.** Both reach the ceiling: the wall door is
  five tiles in a five-tile hall, the run gate four in a four-tile hall.
- **Getting down without Fire.** The shaft is ice from the notch to the floor; there is no other
  way between the top halls and the bottom hall.
- **Losing the stone.** The stone sits in a notch one tile deep on a single-tile shaft, so Earth
  can never push it out again, and nobody can take the block out from under it: Fire is the only
  one who melts ice, and the waist corridor, the only place he touches the stack, is one tile high
  and level with the block below the stone's, so he cannot jump up to the stone's block.
- **Water's pad from the west side.** The pad is east of the run gate; the lake is west of it.

## Kinship with the campaign

The nearest campaign level is **Thin Ice** (`l39_thin_ice`, 3p, Fire + Water + Earth), where
Fire melts an ice plug so that a boulder **drops** and opens a gate. Meltwater Stair is built on
the reverse: Fire takes the ice out from under the stone **without** letting it drop, because
melting is local and the blocks above a melted one hang. Thin Ice uses ice as a plug that is
either there or gone; here the same shaft of ice is two machines at once, a stand for the stone
above the cut and a one-way lift below it. In this repo, **Hot Foot** (`hot_foot`) shares the
props (Fire on ice against a clock) but is about how long one block bears Fire, not where he
touches the stack.

## A note for the audit

`tools/audit.mjs --fast` counts twelve element barriers here: it counts every ice block. They are
one machine, the pillar in the shaft, and nothing in the level is an ice wall in front of a door;
the only element-locked crossing is the lake (Water's pad).

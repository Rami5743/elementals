# Touch and Go

**Introduces:** one touch as a press *and* a release, used both ways round. Air flies past the turbine (a press) and it
runs down two and a half seconds later with nobody there (a release); on a line of changeover gates
whose phases alternate, that one touch lets Fire through a raised gate at once and a lowered gate
further on when it runs down, and Fire has to hop a westward belt to get there in time. At the end
the roles swap: Fire's timed button is Air's clock, and she runs the same race.

## The map

Five rooms in a row along one hall (rows 14–17, floor row 18), joined by four **changeover gates**.
Each gate is one column holding two doors on the same keys: a 17-tile portcullis that hangs from row 1
and a 4-tile shutter that fills the doorway, one of them inverted. Whichever way the key is set one of
the two is shut, so a gate is never open at rest. A door moves 4 px a tick: the shutter changes in a
quarter of a second, the portcullis takes over two. **For about 1.7 s after the key changes both are
up**, and that is the only way through. Under every gate is a one-tile hole and a one-tile pocket.

| gate | x | portcullis at rest | opens just after its key is | keys |
|---|---|---|---|---|
| 1 | 6 | up (inverted) | **pressed** | Fire's lava seat K (x1, under a one-tile roof), Air's turbine T |
| 2 | 18 | down | **let go** | T, Fire's timed button B |
| 3 | 21 | up (inverted) | **pressed** | T, B |
| 4 | 32 | down | **let go** | T, B |

- **T** is a two-wide turbine halfway up a breeze shaft (x15–16, strength 0.9, lifts Air only). The
  breeze starts two tiles above the floor, so Air jumps into it; it carries her past T to a loft, and
  the loft leads west to a chute that drops her back into the hall at x8. T stays on for 150 ticks
  after she has flown past it. A trip round takes about five seconds, and she can make it as often as
  she likes.
- **K** is a light plate over a one-tile lava basin in a nook one tile high: only Fire can sit on it
  (Air cannot jump in the nook and would drown in the lava).
- **B** is a timed button (150 ticks) at the far east end of the exit room: Fire's version of the
  turbine, a press now and a release two and a half seconds later.
- The floors of the two rooms Fire has to cross in a hurry (x7–14 and x22–30) are **westward belts**
  (speed 2.2): walking nets Fire 1 px a tick, hopping leaves the belt behind.

## The intended solution

The recorded solution takes 24.3 s; par is 50 s. **This is under the 30 s floor; see HOLD.md.**

1. **Fire sits on the lava seat.** Gate 1's shutter rises, its portcullis starts down; Air, waiting at
   gate 1, hops through. Fire must stay on the seat until she is through: a raised gate shuts the
   moment its key is let go.
2. Fire walks back to gate 1 and waits there. Air crosses the first belt and stands under the breeze.
3. **Air jumps into the breeze** and is carried past the turbine. Gate 1 opens at once: Fire hops
   through. The turbine runs on for 2.5 s and then lets go, which opens **gate 2**: Fire has to hop
   along the belt to reach it (walking gets him there after it has shut again). On the way through he
   can drop into the pocket under gate 2 for his gem and jump out on the far side before it shuts.
4. Air comes over the loft and down the chute, crosses the belt again and waits under the breeze until
   Fire is at gate 3 and its portcullis is right up again.
5. **Air rides the breeze a second time.** Gate 3 opens for Fire; 2.5 s later gate 4 opens, across
   the second belt. Fire hops the belt and goes through.
6. **The roles swap.** Air comes round and waits at gate 2. Fire presses the timed button; when it
   runs out, gate 2 opens for her.
7. Air walks to gate 3 and waits for its portcullis to come right back up. **Fire presses the button
   again**: gate 3 opens at once (Air can dip into its pocket for her gem), and when the button runs
   out gate 4 opens, across the second belt. Now Air is the runner: walking she is too late, hopping
   she is in time. Both go home.

## Why each player is needed

- **Fire** is the only one who can sit on the lava seat, so without him Air never gets past gate 1;
  and at the end he is the one on the far side of every gate, the only one who can work the button for her: the last two gates are his turbine for her.
- **Air** is the only one the breeze lifts and the only one who turns the turbine, which is the only
  key on Fire's side of gates 1 and 3 and the only thing that lets go of gates 2 and 4 for him.
- Nobody can open a gate for themselves: a raised gate shuts when its key is let go, so the presser
  must stay where the key is; a lowered gate opens only after its key is let go, and every key is too
  far from the gate it opens (the turbine's loop is about five seconds, its run-down 2.5 s plus the
  1.7 s window).

## The insight

The tall door tells you the phase. A gate whose portcullis is **up** at rest opens when a key is
**pressed**; one whose portcullis is **down** opens when a key is **let go**. Air's turbine is both:
her touch is a press now and a release in two and a half seconds, so one flight carries Fire through
a raised gate and the next lowered one, if he runs. At the end Fire has to work a plain plate the same
way, and then it is his button that is her clock: the same press-and-run-down, with the runner and
the key-holder swapped.

## Likely failures and how players recover

- **Fire steps off the lava seat to follow Air** (or tries to open gate 1 for himself): the gate
  slams shut the moment he leaves the seat. He sits down again. Proved by the shortcut *Fire steps off
  his own lava key and runs for gate 1*.
- **Air flies before Fire is at the gate**, or **Fire walks the belt** and reaches gate 2 or 4 after
  it has shut: Air goes round again (about five seconds) and touches the turbine again; the run-down
  reopens the lowered gate he is waiting at. The press of that touch opens nothing he needs.
- **Fire presses the button before Air is at the gate**, or **Air walks the second belt**: she is
  late or not there; he waits for the button to run out and the portcullis to reset, and presses
  again. A timed button can be pressed again at any time, so nothing is lost.
- **Somebody falls into a pocket** (a mistimed hop, a gem dip that took too long, or standing idle on
  a belt, which carries you west into the hole of the gate behind you): the pocket is safe and a body
  in it cannot hold a door. It is let out by the next window of that gate, on either side, so the
  partner works the key again.
- **Air tries to race her own turbine to gate 2**: the loop is too long. Proved by the shortcut *Air
  touches the turbine and races it to gate 2 herself*.
- Nothing in the level can be lost for good and nobody can die: the only liquid is the lava seat,
  under a roof Air cannot get into.

## Recovery, proved

`node levels/touch_and_go/recovery.mjs` plays two mistakes and then wins (tick 2181): Fire walks into
gate 1's hole instead of hopping it and stays in the pocket until the gate has shut over him (Air goes
round again; the next press opens gate 1 and he jumps out on the far side), and then Fire walks the
first belt instead of hopping it and reaches gate 2 after it has shut (Air goes round a third time;
the run-down opens it for him where he waits). The rest of the level is then played as usual.

## Motor challenge, measured

- **The window** of every gate, for someone already waiting at its edge: a hop started 10 to 110 ticks
  after the key changes gets through (1.7 s). Earlier or later lands in the pocket.
- **The run between a pressed gate and the lowered one after it**: from the touch, the turbine lets go
  after about 167 ticks and the gate then stays passable for 110 more. Hopping the belt, Fire reaches
  the second gate just as it opens, with the whole window in hand (he can lose about 1.5 s on the way
  and still make it); walking, he arrives 2.2 to 2.4 s after the turbine let go, a third to half a second after the gate shut. It
  is the same for both of Fire's runs. A miss costs one more trip round for Air, never the level.
- **Air's run** from gate 3 to gate 4 on Fire's button: hopping, she reaches gate 4 10 ticks before it
  opens; walking, 120 ticks after, just after it has shut. A miss costs one more press.

## Shortcuts that were closed

- **Holding a gate on a head** (the eight `?` notes, one per door): there is nowhere to stand under a
  gate. The doorway is a one-tile hole, and someone who leans into it from either edge falls into the
  pocket; the portcullis then shuts over them (measured with a test plate at gate 2: Fire leaned in
  from the east bank while it closed and dropped into the pocket; Air, on the west bank, could not get
  past in 600 ticks of trying). A body in the pocket is below the floor, out of reach of both doors.
- **Fire opens gate 1 himself**: the seat is a press and the gate shuts when he leaves it
  (shortcut script).
- **Air opens gate 2 herself** with her own turbine's run-down: too far round (shortcut script).
- **Air on the lava seat**: it sits in a nook with a one-tile roof, so she can neither jump over the
  lava to touch the plate nor stand on it.
- **Air hops along under the breeze**: the breeze catches her and takes her up, past the turbine, so
  any trip east of x14 in the hall is on foot under it.
- **Head stacks**: the hall is four tiles high and every gate fills it from floor to roof (the
  portcullis slot is rock on both sides up to row 1), so nobody gets over a gate from a head.

## What I tried to invent first

The level started from a measurement: a closing door pushes a player down through a one-way grating
under it (measured: a portcullis wired to a test plate pushed Fire through `=` into the pocket below).
That makes a gate nobody can prop open, but on its own it made a gate that also let people wait inside
it for the other phase; a single column with a hole under it does the same job more simply. The
changeover gate itself is in the vocabulary (`slow-door-outlives-its-signal`, used by the four-player
Changeover) but in no two-player level; what is new is the turbine's run-down standing in for a second
hand on the same key.

## Kinship with the campaign

The nearest campaign level is **Keep It Spinning** (a machine that runs only for a moment after each
touch), and in this repository the four-player **Changeover**, which built the same gates. There every
key is a hand that has to be in one place; here the key that matters is Air's turbine, which presses
and lets go on its own, so the puzzle is a race between two gates and a belt rather than a relay of
people stranded at keys.

# Minute Hand

**Introduces:** a gate on a dial mark that opens for a sweep of the hand, which is long enough for
one crossing and never for two in a row; here two crossings have to happen one after the other, so
the turner has to stop the hand on the mark rather than sweep past it, and his own way down is on
the next mark.

Fire + Water + Air. Motor challenge on: one precise moment, letting go of the crank while the hand
is on the middle mark (a window of 174 ticks, 2.9 s, plainly visible on the dial along the top of
the screen). Missing it costs a trip of the hand to the end of the slot and back, about thirty-five
seconds in all, never the level.

## The layout

- **The dial**, in a sealed slot along the top: a crate on a one-tile loop shuttle (18 tiles of
  track, 0.5 px a tick, a second's pause at each end). Two marks hang in the slot: **B**, two tiles
  wide, in the middle, and **A** at the left end. The hand starts at the right end, on no mark.
  The shuttle runs only while somebody holds the **crank** (a hold button) and stops dead where it
  is the moment nobody does.
- **The loft**, under the slot, holds the crank. Its only way in is the **breeze** (strength 0.9, a
  draught that lifts nobody but Air) up the shaft at the left end of the start hall. Its only way
  out for Air is the **hatch** in its floor above the far hall, a door that needs mark **A** and the
  **torch** together. (The breeze lifts Air, so he cannot come back down it.)
- **The start hall**, where everyone begins, ends in a tunnel one tile high over a six-tile
  **lake**: Water wades it, nobody can jump in it, and nobody can ride on a head through it.
- **The gate** at the end of the tunnel is open while the hand is on **B**.
- **The far hall**: the **freeze pad** for the lake at its far end (so the lake can only be
  frozen from beyond the gate), the **torch** just past the gate, the three exits, and a **back
  draught** (0.9) up into the loft, which lets Air go back up to the crank whenever he likes.
- The lake stays frozen for good once Water has stood on the pad: nothing ever thaws under anyone.

## The intended solution

1. **Air rides the breeze up to the loft** and takes the crank. Water wades the lake under the
   low roof to the gate. Fire waits on the near bank; the lake is water, and he cannot touch it.
2. **Air cranks, and lets go while the hand is on B** (the precise moment). The gate opens and
   stays open.
3. **Water goes through the gate first**, walks to the far end of the hall and **stands on the
   freeze pad**: the lake freezes.
4. **Fire walks the ice**, goes through the gate and **lights the torch**.
5. Only now **Air cranks the hand on to A**. The gate shuts behind everyone, the hatch has its two
   keys (mark A and the lit torch) and opens, and **Air comes down last**. All home.

Air's gem hangs under the loft roof on his way to the hatch, Water's over the freeze pad, Fire's
just past the torch: each a jump off the path (placed with `tools/gem-spots.mjs`).

## Why each player is needed

- **Air** is the only one the breeze lifts, so the only one who can reach the crank (a partner can
  ride up on his head, but only Air can come down any way but the breeze, and the dial still
  needs somebody up there).
- **Water** is the only one who can wade the lake, and the only one who can freeze it, from the
  pad beyond the gate.
- **Fire** is the only one who can light the torch, the second key to Air's hatch; without him Air
  stays in the loft for good, however the dial is set.

## The insight

The gate is a mark on the dial, and a sweep of the hand opens it for about three seconds: enough
for Water to go through. But Fire can only start across once Water is through **and** on the pad
at the far end of the hall, so the gate has to serve two crossings one after the other, and the
only way to give it that long is for Air to *stop* the hand on B. And Air cannot come down to help
or to go home without turning the hand on to A, which shuts the gate: the turner is last.

**The interlock:** the move that lets Air out (the hand to A) shuts the gate behind the others, so
if he makes it before Fire is through he strands Fire on the near bank and himself in the loft
(the hatch has no torch). **The counter-intuitive step:** the one who freezes the lake for the
walker goes ahead of him, through the gate, to freeze it from behind; and Air has to stop the hand
halfway rather than run it to the end where his own way down is.

## Plausible wrong plans

1. **Fire waits for the gate first.** The lake is water and the pad is on the far side: nothing he
   can do until Water has gone through. Costs nothing but time.
2. **Air runs the hand straight to A**, to come down and help. The hatch needs the torch too, and
   the torch is past the gate; he is still in the loft, and the gate only swept open on the way.
   The hand turns at A and comes back.
3. **Air lets the hand sweep past B.** Water gets through on the sweep, but Fire cannot: he needs
   the lake frozen first. Air has to crank the hand round A and back, and Fire takes the sweep back.

## Likely failures and how players recover

Every case below is played in `recovery.mjs` (`node levels/minute_hand/recovery.mjs`), recovering
in place and winning with nobody dead.

- **Air misses the stop** and the hand sweeps past B: Water goes through on the sweep and freezes
  the lake, Fire crosses and waits at the gate; Air cranks on round A and back, Fire takes the
  sweep, Air cranks on to A again. About 35 s lost.
- **Air turns the hand on before Fire is through**: the gate shuts in Fire's face, the hatch stays
  shut (no torch). Air cranks on round A and stops on B on the way back.
- **Air comes down and wants to go back up** (a gem left behind, a change of plan): the back
  draught in the far hall lifts him into the loft, and the hatch is still open.
- **Fire jumps on Air's head and rides up the breeze with him**: the loft opens straight onto the
  breeze, which lifts only Air, so Fire steps back into it and falls back down to the hall.
- **Nothing can be lost for good:** the dial is a loop that always comes back, the lake never
  thaws once frozen, and the only liquid is the lake itself, visible from the start hall.

## Timed windows (motor)

- **The stop on B:** mark B is pressed for **174 ticks (2.9 s)** while the hand sweeps over it;
  letting go anywhere in that span leaves the gate open for as long as anyone needs. Air holds the
  crank from the start, so there is no worse place to wait: he watches the hand come.
- **The sweep (only in the recovery after a missed stop):** the gate is passable (open 30 px or
  more) for **183 ticks (3.05 s)** per sweep. Fire, who takes it, has the lake frozen behind him
  and 20 s of warning (the hand going to A and back), so he waits at the gate: from there it is a
  step. From the near end of the ice it is nine tiles, 90 ticks, leaving 93 ticks (1.55 s) to
  start in. From the start bank it would be 73 ticks, but nothing keeps him there once the lake
  has frozen.
- No two players ever have to move together. Two precision moments at most (the stop, and the
  sweep if the stop was missed).

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports why it fails.

- **Fire rides across the lake on Water's head**: the tunnel over the lake is one tile high, and
  scrapes him off into the water (Fire dies at the tunnel mouth).
- **Air comes back down the breeze** after setting the dial, to help or to walk the ice: the
  breeze lifts him whatever he presses (he hovers at the shaft top).
- **Air comes down the back draught** from the loft: same, the 0.9 draught holds him up.
- **Water holds the gate with her head** as the hand sweeps past B (the `?` note on the gate):
  the head-hold skips nothing. Whoever holds it is not on the pad, the lake is not frozen and Fire
  cannot reach the gate; and once Water has frozen the lake she is fourteen tiles from the gate,
  which a sweep does not last for. The only way through for Fire is the stop, or the next sweep.
- **A rider up the breeze** (Fire on Air's head) reaches the loft but gains nothing: Air is still
  needed up there, and the rider can only fall back down the breeze (recovery case 4).
- The hatch cannot open early: it needs the torch, which is past the gate, which Fire reaches only
  over the ice that Water freezes from beyond the gate. So when the hatch opens, everyone is
  through. Nobody but Air ever reaches the loft's far side.

## Length

The solution runs 30.0 s. The further phase considered was a second gate on the dial for Fire
alone (making Air stop the hand twice), dropped because it is a second precision moment that
only repeats the first, and the motor rules allow at most two counting the recovery sweep.

## Novelty

`node tools/novelty.mjs minute_hand`: **PASS (invented)** with `sweep-serves-one-stop-serves-two`,
coined for this level. The core tag shares only the words "comes down" with Wind Storeys and
Caryatid; neither has a dial, a stop or a second crossing.

## Kinship with the campaign

No campaign level has a dial. The nearest by ingredients is **Updraft** (l09): a torch wakes a fan
that carries Air where nobody else can go. Here too a draught lifts only Air, to the one place the
dial can be turned, but what Air does there is the puzzle: a switch set by *where he lets go* of a
moving thing, and a gate whose time open depends on whether he stops it or lets it sweep past. In
this repo the dial comes from the two-player **Stopwatch**, where each player turns it from the
bottom of a well to free the other; here the turner is never freed by anyone, the mark has to
serve two crossings in sequence, and the turner's own way out is the move that ends them.

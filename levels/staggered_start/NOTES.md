# Staggered Start

**Introduces:** two stones on one belt, each opening a gate while it rides over that gate's plate.
The windows come in the order the stones reach their plates, not the order the plates lie in. The
gates lie on the road in a different order from their plates along the belt, so the second stone
has to be held back until the first is further ahead than the plates are apart. Hold it too long,
though, and the third gate is gone.

Group: Water + Air. Motor: on.

- **The gallery** (along the bottom, sealed, visible): a belt the length of the level. It runs home
  (west) whenever the turbine is still, and out (east) while it spins. On it, from home: the
  trailing stone, the **brake** (a one-tile door), two crates, and the lead stone. Three heavy
  plates lie over the belt: **plate A** nearest home (x 15–18), **plate B** (x 28–31) and
  **plate C** (x 32–35). The players weigh 1 each, so only a stone presses a plate.
- **The road** (upstairs, three tiles high): the landing, then gate B (x 22), gate A (x 28) and
  gate C (x 34), then the two exits. Each gate opens only while its plate is pressed *and* the
  turbine is running. So on the road the order is **B, A, C**, while along the belt the plates lie
  **A, B, C**.
- **The turbine** hangs over the landing. Air jumps at it, and it runs on for 1000 ticks after she
  leaves it.
- **Water's seat**: a plate in a one-tile pocket of water inside a stone block in the yard, under a
  one-way lid. Only Water can sit there; Air dropping in would drown. The seat opens the brake.
- **The yard** (below the road): the spawn, the seat block, and a stair of one-way ledges up to the
  landing. Between the gates there are two one-way lids in the road floor. Anyone caught there drops
  seven tiles into the yard and walks back up the stair. Seven tiles is too high to climb back.
- The level opens with the stones on the **wrong side** of the brake, pressed against it by the
  belt.

## The intended solution

1. Water takes her gem by the spawn and climbs onto the seat block. Air goes up the stair to the
   landing, under the turbine.
2. Water drops into her seat. The brake opens and the belt carries everything home: the trailing
   stone goes past the brake to the wall, and the first crate stops under the brake. She climbs out.
   The brake comes down on the crate, and the stone behind it (30 px) cannot pass under a door
   resting on a crate (28 px).
3. Air spins the turbine. The belt runs out. The lead stone and the crates go; the trailing stone
   stays behind the brake. Air waits at gate B.
4. The lead stone reaches plate A, and gate A flickers open with nobody near it. **That is Water's
   cue:** she drops into her seat, the brake lets the trailing stone go, and she climbs out and
   sprints up the stair.
5. The lead stone reaches plate B: gate B opens. Air goes through, and Water arrives in time.
6. The trailing stone reaches plate A: gate A opens again, and both go through.
7. The lead stone reaches plate C: gate C opens. Both go through. Air jumps for her gem in the exit
   room, and they go home.

20.4 s, both gems, par 45 s (twice the solution, rounded up to 5 s).

## Timed windows and precision moments (measured)

There are two precision moments.

1. **Water's release.** She may drop into her seat anywhere from **180 to 370 ticks after Air's spin**
   (190 ticks, 3.2 s). Measured from where she naturally waits, on the block beside the lid. Too
   soon, and gate A opens for the trailing stone before gate B has opened at all. Too late, and the
   lead stone has left plate C before anyone is through A. Later still, she misses gate B. The cue
   (gate A flickering open for the lead stone) puts her in her seat at about 300, inside the window.
2. **The run through the gates.** Each gate stays passable (open 30 px or more) for **137 ticks
   (2.3 s)**: gate B from 633 to 770 ticks after the spin, gate A from 668 to 805, and gate C from 740
   to 876. Players wait in front of each gate, so 2.3 s is the window from the worst natural place to
   wait. Nobody has to jump in sync: the two walk through one after the other.

Everything else (the homecoming, the spin, the climb) is untimed.

A missed move is retried in place. The turbine runs down, the belt brings the stones home, and the
gates stay shut on the way back. Whoever is caught between gates drops through a lid into the yard.
Water sits through one homecoming, and the start position is back. Nobody can die anywhere on the
intended route: there is no sludge.

## Why each player is needed

- **Air** is the only one who can spin the turbine, and without it the belt only ever runs home.
  The turbine hangs too high to touch from the floor, and only a turbine moves the belt.
- **Water** is the only one who can sit in the seat: it is a pocket of her own water under a lid,
  and Air drowns there. Without the seat the trailing stone can never be held back (it rides out
  with the lead stone), and neither can the stones be brought home behind the brake at the start.
- Neither can do the other's job, and the release has to happen while Air's turbine is already
  running. So the level needs both of them.

## The insight

The plate nearest home belongs to the gate you reach second. A single stone, or two let go
together, opens the gates backwards: the middle gate first, while you are still in front of the
first. The second stone has to be held back until the first is further ahead than the plates are
apart: you let it go when the first stone flickers the middle gate open for nobody.

## Interlock and the counter-intuitive steps

- **Letting the stone go spends it.** Once the trailing stone is past the brake it cannot be called
  back until the turbine has run down (about 17 s) and the stones have come all the way home. And
  every tick Water waits in her seat is taken from her sprint to gate B: the release is pinned from
  both sides, by gate A below and by gates C and B above.
- **The first move is to send the stones home**, not to start the belt: Air spinning at once sends
  the trailing stone out unheld.
- **Water has to watch a gate open uselessly and treat that as her signal**, rather than run for it.

## Two plausible wrong plans

- **"Let both stones go at once and run."** The stones start three tiles apart and the plates A and
  B are ten tiles apart. Gate A opens for the trailing stone and shuts again long before gate B
  opens for the lead one. (They drop back through a lid and try again.)
- **"One stone is enough: it opens all three gates."** It does, in the order A, B, C. On the road the
  order is B, A, C, so gate A has already come and gone while you wait at gate B.
- And the over-correction, **"wait until gate B is open, then let the second stone go, to be
  safe"**: the trailing stone is now so far behind that gate A opens only after the lead stone has
  left plate C (or after the turbine has run down), and gate C never opens behind you.

## Likely failures and how players recover

Proved in `recovery.mjs` (each case recovers in place and wins with nobody dead):

- **Air spins before the stones are home.** All three ride out together with the trailing stone
  unheld. Gate B opens; gate A never does. Both drop through the lid into the yard. Water sits while
  the turbine runs down and the stones come home, and the intended order follows (52.7 s in all).
- **Water lets the second stone go at once.** Both are caught between gates B and A. They drop back,
  Water sits through the homecoming, and they try again (53.1 s).
- **Water stands up before the stones are home.** The trailing stone stops outside the brake. She
  sits again, since the belt is still running home, and the intended order follows (21.7 s).

## Shortcuts that were closed

All are scripted in `solution.mjs` (`shortcuts`) and fail in `check`:

- Both stones let go at once: fails at gate A.
- Only the lead stone goes: fails at gate A.
- Air spins before the stones are home: fails at gate A (both stones ride out together).
- Second stone let go once gate B opens: fails at gate A (the turbine runs down first).
- Second stone let go a little too late (lead stone past tile 19.6): fails at gate C.

Other holes considered:

- **Standing on a plate instead of a stone:** the plates are heavy, nobody in this group weighs 2,
  and the gallery is sealed.
- **The stones on their way home:** passing B then A is the right order for the road, but each gate
  also needs the turbine running, and the belt only runs home while the turbine is still.
- **Holding a gate open with a head** (the three `?` notes): this only relaxes a timing, never the
  stagger. Whoever holds a gate must already be past the gates before it. Gate B first opens for
  the lead stone on plate B, after it has already crossed plate A, so the first opening of gate A
  after anybody is through B is always the trailing stone's. Gate C first opens after that. Holding
  B lets a late partner through B, but they still need the trailing stone at A. Holding A or C lets
  a partner through who has already made the earlier gates. No sludge is needed under the gates,
  and leaving it out means a mistimed step under a closing gate costs nothing.
- **Air in the seat:** she drowns; that is a restart, not a shortcut. A brief touch on the way in
  opens the brake for a tick or two, far too little for a stone to pass.
- **Flying over a gate:** every gate reaches the ceiling. The turbine alcove is above the landing,
  on the near side of gate B.
- **Climbing back into the road from the yard:** the lids are seven tiles up, out of reach even for
  Air jumping from Water's head.
- **The stones bunching at the east end:** the lead stone gets there about 900 ticks after the
  spin, and the turbine stops about 100 ticks later. The trailing stone is some 300 ticks behind,
  so it never catches up. By then everyone has finished or failed, and even fully bunched stones
  come home through the brake correctly, because the crates ride between them.

## Length

20.4 s, under the 30 s aim. The further phases I tried, and why they were not real puzzle:

- **Air's last spin as a second decision.** A short run-down (200 ticks), so that Air must spin
  again *after* gate B opens and gate C reads her clock. The overlap between "the clock still runs
  at gate C" and "Air still makes gate B" was about 60 ticks, below the 1.5 s floor, and the two
  windows strangled each other.
- **The turbine down in the yard, with both players sprinting the stair.** The single-file stair
  turned it into a collision test between partners, not a puzzle.
- **A return round on the stones' way home**, with a second set of gates read in reverse. Once the
  first round is right, the spacing survives the trip, so the round is automatic: about ten seconds
  of waiting for the stones to come back.

## Kinship with the campaign

The nearest campaign level is **Furnace Line** (also Water + Air): a belt carries a boulder towards
a heavy plate, against a clock, and a lever turns the belt round. There one stone travels and you
race it. Here two stones share one belt, and what you work out is their *spacing*: the order of the
windows is set by how far apart the stones are, not by where the plates lie. You set that spacing
by holding one stone back with a brake and letting it go on a cue. Portcullis (plates far from
their gates) and Express (a short window at the end of a run) share the timed-gate flavour, not
the action. At three players, Sorting Yard sends two loads down one belt to opposite ends; nothing
here is sorted.

## Review checklist

1. Campaign idea? No: holding back the second of two loads, to reorder the windows, is not in the
   campaign (see above).
2. One barrier per element? There is one element barrier (the turbine). Water's part is a seat, not
   a barrier.
3. Order forced? Yes. Releasing at once, using one stone, and releasing late are all scripted and fail.
4. Rule nobody can see? The belt, the stones, the plates and the gates are all visible, and the sign
   says how the gates work. The crate spacers are the one hidden rule (a door resting on a crate
   stops a stone), and they only make the reset work; players never need to know it.
5. A quirk as the whole level? No: the level is about ordering windows by spacing loads.
6. Roles interchangeable? No: only Air spins, and only Water sits in water.
7. Bookkeeping? Three gates and three plates, read in one glance at the gallery.
8. Padding? There is waiting for the stones, inside the timed sequence. The longer walks are the
   stair sprint, which is the motor challenge.
9. Demanding ending with no retry? Every attempt can be repeated (proved in `recovery.mjs`).
10. A gem for each player? Water's is at the spawn (a jump). Air's is up in the exit room (a jump
    after gate C).
11. Campaign name? No.
12. A gate held open with a head? Considered above: it only relaxes timing.
13. A rider going where only the carrier should? There is no carrying in this level.
14. A plate on a one-way ledge? No: the seat sits under a lid, and nobody's head reaches it from
    below.
15. Too long or abstract? 20 s, one idea.
16. Nothing to do but the solution? Three wrong plans are natural (above).

## Hints

1. Watch the three gates while the stones ride out: which one opens first, and which one do you
   reach first?
2. The middle gate opens while a stone crosses the plate nearest home. The brake under the water
   seat holds back only the second stone.
3. Let the stones come home with Water in her seat. Air spins the turbine; Water lets the second
   stone go as the middle gate flickers open for the first, then runs up the stair.

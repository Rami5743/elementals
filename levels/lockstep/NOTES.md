# Lockstep

**Introduces:** a pillar that stands only on whoever is under it. The rider on top is held up by a
partner on the pit floor, and the footing moves the rider on by walking out from under him.

Fire + Earth, motor ON. Two timed moments, each a window of 1.5 s or more.

## The map

- **The start bank** (left). Fire starts there with the stone, behind a one-tile kerb. Its left end is
  the shaft of the **bank lift**, two tiles wide, always looping between the bank and the floor of pit A.
- **Pit A**, sixteen tiles deep, holds three pillars:
  - **the short pillar**: two tiles wide and four tall, standing in a well on a high rock plinth
    straight off the bank;
  - **pillar 2** and **pillar 3**: full-depth pillars, one tile wide.

  Their feet are **heavy** plates. A tunnel runs under the bank and the plinth to the bank lift, and
  a one-tile-high stretch in it scrapes a stone off a head.
- **The mesa.** On top: the torch. Through it: the **mesa lift**, two tiles wide, parked at the top
  until the torch is lit, then looping. Under it: a chamber from pit A's floor to a gate into pit B,
  which the torch latches open.
- **Pit B**, as deep, holds **pillar 4** and **pillar 5**, whose feet are **light** plates. At its
  far end, a gale shaft (strength 2) up to the far bank, blowing only while something heavy stands
  on the **wind key**, a heavy plate on the far bank.
- **The far bank** (right) holds both doors.

Every pillar is an upright door hung from the walkway, wired INVERTED to the plate at its own foot.
It comes down out of the roof only while something stands at its foot, and stops on that head.
When the footing walks away, the pillar draws up from the bottom with its top fixed. The rider keeps
his floor for the pillar's height × 8 ticks: about 0.4 s for the short pillar, and a little over
2 s for the full ones. The next pillar's top is there the instant somebody is under it.

## The intended solution

1. **Earth goes up for the stone.** He starts on the floor of pit A, but the short pillar has
   nothing under it, and the bank is four tiles from pillar 2. He walks the tunnel to the bank lift,
   rides up, hops the kerb and pushes the stone off the bank. It drops into the well onto the short
   pillar's plate, and the short pillar comes down onto it for good.
2. Earth walks over the short pillar (his gem hangs above it) and drops into pit A.
3. **Pit A, Earth is the footing.** Earth stands at pillar 2's foot and it comes down onto his head.
   Fire walks off the bank onto the short pillar and hops to pillar 2.
4. **Earth walks out from under pillar 2** to pillar 3's foot. Pillar 3 is there at once, and
   pillar 2 starts drawing up under Fire. Fire hops across inside the grace (**timed moment 1**,
   measured 99 ticks = 1.65 s with both pillars standing). He hops on to the mesa.
5. **The torch.** Fire walks over the parked mesa lift and lights the torch. The lift starts looping
   and the gate under the mesa latches open. Fire drops into pit B, takes his gem between its
   pillars, and stands at pillar 4's foot.
6. Earth walks through the chamber, rides the mesa lift up, and hops onto pillar 4, which stands on
   Fire's head.
7. **Pit B, Fire is the footing.** Fire walks out from under pillar 4 to pillar 5's foot, and Earth
   hops across inside the grace (**timed moment 2**, measured 112 ticks = 1.87 s). Earth hops to the
   far bank.
8. **The wind.** Earth stands on the wind key and the gale in pit B blows. Fire rides it up and
   steers onto the far bank. Both go to their doors.

Solution: 27.7 s. Par 60 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Earth** is the only body heavy enough for pit A's feet, and the only one who can push the stone.
  The stone is pit A's first footing, so without Earth there is no way across pit A.
- **Fire** is the only one who can light the torch. The torch runs the mesa lift, Earth's only way
  up from the pit floors, and opens pit B. Fire is also the only one the gale lifts out of pit B.
- The roles swap between the pits. Pit A's plates want weight, so Earth is underneath and Fire on
  top. In pit B anyone could be the footing, but Earth's door is on the far bank. No wind lifts
  Earth, so he has to cross pit B on the tops, and Fire is the one underneath.

## The insight

The pillar you stand on is held up by your partner. The only way he can give you the next one is to
let go of this one and walk out from under it. You are never handed a floor: you are always on one
that is already going, and you hop inside the time it takes to draw up its own height. Two
corollaries make the level:

- **A short pillar cannot be walked out from under.** Its grace is a fraction of a second, so its
  footing has to be something that never needs to move on: the stone, sent in from above. Earth's
  first job is therefore to leave the pit he needs to be in and spend the stone.
- **The plates decide who is underneath.** Heavy feet in pit A, light feet in pit B: the same
  machine, used the other way round.

## Likely failures and how players recover

Nothing can be used up. Every fall lands on a safe pit floor. Both lifts loop, and the torch and the
gate stay lit and open. The stone can only go into the well: the kerb stops it from going back into
the lift shaft. `recovery.mjs` plays each of these to a win with nobody dead.

- **Earth stands at pillar 2's foot from the start.** Pillar 2 comes down, but Fire cannot reach it
  from the bank (four tiles). Nothing is lost: Earth goes up for the stone.
- **Earth is the short pillar's footing himself** (he hops over the stone into the well). Fire can
  step onto the short pillar, but when Earth walks on, the pillar is gone almost at once, long before
  pillar 2 can come down. Fire drops onto the plinth and walks off into pit A. Both ride the bank
  lift up, and Earth sends the stone in.
- **Fire hops for pillar 3 before it is there**, or dawdles until pillar 2 has gone. He falls into
  pit A. Earth steps out from under pillar 2 to let him by, Fire rides the bank lift up, and they go
  again from the short pillar, which still stands on the stone.
- **Earth hops for pillar 5 too early.** He falls into pit B. Fire steps aside, Earth walks through
  the open gate to the mesa lift, rides up, and they go again.
- **Earth holds pit B's pillars for Fire**, as he did in pit A. Fire crosses to the far bank, and
  then Earth is the one stuck below, with his door up there. Fire drops back into pit B, Earth rides
  the mesa lift up, and they cross the right way round.
- **Earth steps off the wind key while Fire is still rising.** Fire drops back to the floor of
  pit B. Earth steps on again.

## Shortcuts that were closed

Each of these is a script in `shortcuts`, and `check` reports why it fails:

- **Earth is the short pillar's footing himself and walks on to pillar 2.** The short pillar's grace
  is about 25 ticks, and Earth needs far longer to drop off the plinth and reach pillar 2's foot.
  Fire falls ("fire missed 15").
- **Fire jumps from the bank straight to pillar 2.** It is a four-tile gap, and Fire's widest is
  three. He falls into pit A.
- **Earth hops up the gale on Fire's head instead of crossing pit B.** A hopping rider does climb a
  gale with its carrier, but this gale blows only while something heavy holds the wind key. The only
  heavy things are Earth himself and the stone, which is fixed in the well. Earth never rises.

Others, checked by hand:

- **No pillar can be skipped.** Every pillar is three tiles from the next. Skipping one means a gap
  of five, and from the bank to pillar 2 it is four.
- **The stone has only one place to go.** Pushed off the bank, it can only land on the short
  pillar's plate. Pushed left, it stops at the kerb. On the plinth it lies against the bank wall,
  where nobody can get behind it.
- **Who can be the footing in pit A.** The plates are heavy, so Fire can never foot them.
- **Before the torch**, pit B, the mesa lift and the far bank are all out of reach. Fire cannot get
  onto the mesa except across pit A's tops.
- **Lift jams.** Nobody fits under either lift's bottom stop: it leaves half a tile above the floor.
- **The `?` notes for p1, p2 and p3** (doors that can be held open with a head) describe the level's
  own mechanism. The pillars are floors, not gates: nobody passes under one. A pillar resting on a
  head stops the pit floor at that column anyway. The only gate, into pit B, latches open with the
  torch.

## Kinship with the campaign

The nearest campaign level is **Low Bow** (`l57_low_bow`): a gate that closes onto a head stops at
that head's height. There, the door resting on someone is a doorway the others pass under. Here,
nobody passes under anything. The door is a floor for somebody else, sixteen tiles above, and what
matters is what happens when the head walks away: the top stays for a moment, and the rider must be
gone by then. **Stepping Stone** and **Express** use the stone as cargo. Here the stone is a footing
that is spent for good.

Novelty: `PASS (invented)` on `pillar-stands-on-its-footing`. The tool flags the core tag as close to
Underpin's (`fire-fells-the-pillar-under-earths-post-from-its-foot`) because both tags use
"pillar" and "under". Underpin's pillar is a block of ice that Fire melts out from under Earth. This
one is a door held up by a partner, and it is the partner's walking away that moves the rider on.
The nearest 2p idea in the vocabulary, `bridge-there-only-under-a-load` (Load-Bearing), is a bridge
that exists while something rests on top of it. Here the pillar exists while something stands
underneath it, and a different player rides on top.

## Length

27.7 s, under the 30 s mark. Every phase is puzzle: the stone, pit A, the torch and lift, pit B, the
wind. The lift rides were sped up rather than padded. Three further phases were tried and dropped:

- **A return trip over pit A** (the torch out on the far side and Fire's door at the start). The
  safe recovery route out of pit A also carries Fire home, so the second crossing was never needed.
- **A third full pillar in a pit.** It adds a third timed hop, over the cap of two precision moments.
  With tighter spacing, Fire jumps over the middle pillar.
- **The stone as a second footing in pit B**, after pit A. It either removed both timed hops, or it
  walled pit B's floor between Fire and his gale (a soft-lock).

## Review checklist

1. **A campaign level's action?** No. Low Bow's head-held door is a doorway; here a door is a floor
   held up from below (see the kinship section).
2. **One barrier per element?** There are no element barriers.
3. **Order forced?**
   - The stone can stand in only for the short pillar.
   - Earth cannot stand in for the stone (shortcut 1).
   - Each pit has only one rider.
   - The mesa lift carries Earth past nothing.
4. **Invisible rule?** The pillar visibly comes down onto whoever is under it and draws up from its
   bottom. The sign states the rule, and the short pillar shows that it keeps its top only briefly.
5. **A quirk plus a walk?** No: five phases, each with its own decision.
6. **Interchangeable roles?** No:
   - Earth: the weight, the stone, and he is the one no wind lifts.
   - Fire: the torch, and the one the gale lifts.

   The pit B footing is the only light job, and the exits force who does it.
7. **Bookkeeping?** Five pillars that all work the same way, one torch, one key.
8. **Padding?** Both lift rides are the price of changing level. They were sped up. Nothing is
   re-climbed in the intended run.
9. **A demanding ending with no retry?** The last timed hop and the wind are each retried in place
   (recovery cases 2 and 5).
10. **A gem each?** Yes:
    - Earth's hangs over the short pillar: a jump from its top.
    - Fire's hangs between pit B's pillars: a jump before he takes his place.
11. **A campaign level's name?** No; checked by `tools/audit.mjs`.
12. **A gate held with a head?** The only gate latches open.
13. **A rider where only the carrier should go?** Earth on Fire's head in the gale is shortcut 3,
    which fails. Fire on Earth's head in pit A reaches nothing.
14. **A plate on a one-way ledge?** There are no one-way ledges.
15. **Too long or abstract?** 28 s. Doors, plates, a stone, two lifts and a gale.
16. **A wrong idea first?** Yes, three:
    - Earth footing pillar 2 at once;
    - Earth footing the short pillar himself;
    - Earth footing pit B for Fire.

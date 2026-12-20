# Ring Out

**Introduces:** a crossing where the keyholder has to come along. One key opens the launch gate and
takes the landing away, so the only way over is to be in the air while it changes. The first time,
Fire stands on the key and lets go while Air glides. The second time Fire has to cross himself, so
nobody is left behind to let go. Air winds a turbine clock on the far bank to be the key instead,
comes home the long way, and launches with Fire on her head so that the clock runs out under them
in mid-glide.

Fire + Air (one of the two thin pairs). Motor: on. Solved in **25.3 s**, par 55 s.

## The intended solution

The map: the near bank (left) ends in the launch gate at column 14, standing on a one-tile lava
sill. Beyond it is a chasm. Its floor, 3 tiles down, is a row of ten one-tile hatches (the landing,
x 21–30) after a six-tile strip of sludge. Under the landing is a rock-floored pit. A ladder of
one-way ledges climbs from the pit's left end up to the near bank. The far plateau is 3 tiles above
the landing, with the turbine, the exits and a one-way ledge in its floor that drops down a shaft
into the pit.

The key is **on** while Fire stands on the plate over his lava pocket (x 5) **or** while the
turbine's clock runs (960 ticks after Air last touches it). Key on: the gate is open and the
hatches are open (no landing). Key off: the gate is shut and the landing is there. The two signs
over the chasm say exactly this.

1. **Flight 1.** Fire stands on the key. The gate opens and the landing drops away. Air runs, hops
   the lava sill through the gate and glides out over the chasm.
2. **Fire lets go while she is in the air.** The gate shuts behind her, the hatches close under her,
   and she lands. Fire is now stranded on the near bank behind a shut gate.
3. Air jumps up to the plateau and **winds the clock** (touches the turbine). The key is on again:
   the gate opens and the hatches drop open.
4. **Air comes home the long way.** She drops through the ledge in the plateau's floor, down the
   shaft (her gem is in it) into the pit, walks left under the open hatches and climbs the ladder to
   the near bank. Meanwhile Fire has been down the ladder for his own gem, at the near end of the
   pit, and back.
5. Fire climbs onto Air's head. They wait by the gate, **watching the turbine's ring**.
6. **Flight 2.** They launch when the ring is nearly out, so that it runs out while they glide: the
   gate shuts behind them, the landing closes under them, and they land together.
7. Air stands at the foot of the plateau. Fire jumps up from her head, then Air jumps up after him,
   and they walk home.

## Why each player is needed

- **Fire** is the only one who can stand on the key: its plate lies over lava. He is also the only
  one who can wait in the lava sill under the gate (and the sill is why that gets him nowhere; see
  the shortcuts). His job is the first motor beat: hold the key for the launch and give it up while
  his partner is committed. After that he is cargo that cannot fly.
- **Air** is the only flier and the only one a turbine answers to. The landing is 7 or more tiles
  past the gate, over sludge, which nobody else reaches. The clock is on the far bank, which nobody
  else reaches.
- Swap them and nothing works: Air cannot stand in lava, and Fire cannot glide or wind a turbine.

## The insight

There are two:

1. **The thing you are holding open is also what takes the landing away.** The natural plan is to
   hold the key until your partner is safe. That is exactly wrong: she is only safe once you let go.
2. **The second keyholder has to be a clock that expires, not a person.** Whoever holds the key gets
   left behind, so the passenger's crossing needs a key nobody holds. Winding the clock is not the
   hard part. The surprising part is that a pair who launch while it is still running fall into the
   pit: it has to be allowed to run *down*.

In one sentence: *hold the gate open, then let go while your partner is in the air; to bring the
keyholder over, wind a clock that lets go for you.*

## The motor beats (measured)

Two precision moments, no more. Both were measured by sweeping the timing in `make()`'s measuring
options (`releaseAt`, `launchAt`), counting only runs that win without a retry:

- **Flight 1, Fire's let-go.** Anywhere from Air passing x 12 (just before the gate) to Air passing
  x 26 (over the landing) works: **132 ticks, 2.2 s**. Earlier, the gate comes down in front of her.
  Later, she has already gone below the landing's row and drops into the pit. Air can also hang back
  in her glide (her descent rate does not change), which makes it more forgiving still.
- **Flight 2, the launch.** The pair at x 8, setting off when the turbine's clock shows anywhere from
  **154 down to 42 ticks** left: **112 ticks, 1.9 s**. Earlier, the clock outlasts the glide and the
  landing is not there when they come down. Later, the gate is already shut or shuts in their face.
  The turbine's ring shows the clock running down, so the moment is legible before it is attempted.

Everything else is untimed. The clock is 960 ticks (16 s). Air's trip home through the pit takes the
script about 10 s, so a human pair have about 2.5 s of slack before the launch window opens, plus
the window itself.

## Likely failures and how players recover

Nothing in the level is ever spent. The key can be stood on again and the clock can be wound again.
Every place a mistake leaves somebody (the pit, the plateau, the near bank) has a way back to the
near bank: the pit's ladder, and the ledge in the plateau's floor that drops into the pit. There is
no soft-lock and no timing mistake kills anyone. `levels/ring_out/recovery.mjs` plays each mistake
below and wins with nobody dead:

1. **Fire holds the key too long** (36.7 s). Air comes down where the landing should be and drops
   through the open hatches into the pit. She climbs the ladder and they fly again.
2. **Fire lets go too early** (28.4 s). The gate comes down in front of Air, who lands back on the
   bank by the sill. Fire stands on the key again and they fly again.
3. **The pair launch as soon as Fire is aboard** (54.5 s). The clock is still running when they come
   down, there is no landing, and both drop into the pit. By the time they have climbed out, too
   little is left on the clock, so Fire takes the key again: flight 1, rewind, home, flight 2.
4. **The pair wait until the clock is out** (49.9 s). The gate is shut. Fire gets off, stands on the
   key, and they do flight 1 and the rewind again.

One more gotcha, deliberately left in: after letting go, the way from the key to the ladder runs
back over the key. Stepping on it while Air is on the landing opens the hatches under her (case 1
again). Walking off the key to the right, away from the ladder, avoids it.

The one hazard that kills is walking into the lava sill (Air) or the sludge strip (anyone). Both
are visible, and each is one tile wide (the sill) or out of the way (the strip). Nothing timed asks
anyone to go near them, and the launch is a running hop over the one-tile sill. A checkpoint stands
on the near bank and one on the plateau, for the game's checkpoint mode.

## Shortcuts that were closed

Each of these is a script in `shortcuts` that `check` runs and that fails:

1. **Air props the gate on her head** at the edge of the sill, lets the landing close, then slips
   out and glides to it. The sill is lava: she can lean over it by a few pixels and take the gate on
   her head, but going on means touching the lava (*air died at x 13.56*). This is also why the sill
   is not a plain hole: with a hole she could drop out from under the gate and glide to the landing.
2. **Fire waits in the lava sill** under the open gate while the clock runs (Air stays on the far
   bank), and steps or leaps out for the landing the moment it closes. This answers `check`'s `?`
   note about the gate resting on Fire. With Fire in the doorway nobody can get past him. When he
   leaps himself, the strip of sludge between the gate and the landing catches him: his best leap
   reaches x 18.6 and the landing starts at x 21 (*fire died at x 18.63*).
3. **Fire leaps from the bank as the clock runs out**, timed so that the landing appears under him.
   It is the same sludge strip (*fire died at x 16.88*). Without it, Fire could time his own leap and
   Air would never need to come home.
4. **A boost out of the pit while the clock runs** (the hatches open): Air jumps off Fire's jump at
   the foot of the plateau. The best boost, swept over every delay from 0 to 30 ticks with each
   player on top (scratchpad probe), puts the jumper's feet at row 12.63, and the plateau is row 12.
   The shortcut plays the best delay (16 ticks) and falls short. The ledge-and-shaft way down from the
   plateau is 8 tiles above the pit floor for the same reason. The hatches cover the whole pit, from
   the sludge strip to the plateau's wall: an uncovered gap there let a boost reach the landing,
   which skipped both flights, so it was closed.
5. **Fire never lets go**, and Air glides for the plateau over the open hatches. Her glide from the
   gate comes down at 0.43 tiles per tile and is 4 tiles below the plateau when she reaches its
   wall. She ends in the pit.

Not scripted, and why it is harmless: Fire jumping off Air in mid-glide onto the plateau with the
clock still running leaves him over and her in the pit. The plateau's ledge drops him home, so it
costs a trip, never the level.

## Length

25.3 s, under the 30 s mark. Every phase is puzzle: two flights with opposite keyholders, and the
trip home that only the open clock allows. I tried two further phases:

- **A second chasm whose clock must start mid-flight** (a turbine hung in the glide path, gate and
  landing wired the other way round). It was not used because it adds a third precision moment
  (the motor bar allows two) and repeats the same beat with the sign flipped. That is more of the
  same, not a new phase.
- **A hatch over the ladder wired to the key**, so that the trip home had to be timed against the
  clock too. It was not used because it makes the trip home impossible while the clock runs, so
  the clock could never be used at all.

Lengthening the clock would only add standing about, which the review rejects as padding.

## Kinship with the campaign

- **Long Haul** (Earth + Air): one turbine, one flight, a passenger jumping off in mid-air. The
  turbine there powers machines while it spins. Here the turbine matters because it *stops*, and
  when.
- **Catch the Lift**: a key far from the ride, and the ride doesn't wait. There the presser runs to
  catch up. Here the presser's job is to let go at the right moment.
- **Crosswind**: Air carries a passenger over sludge. Here, too, but the passenger's crossing is
  the second one, and it is keyed by a clock.
- In this repo, **Landing Party** (3 players) built the gate-and-landing changeover. It hands the key
  from player to player over two chasms. With two players there is nobody to hand it to, and that
  is what this level is about: the flier sets the far clock to let go for her.

Novelty: `node tools/novelty.mjs ring_out` → **PASS (invented)**,
`clock-runs-out-under-the-glider` (added to `tools/ideas.mjs`).
`flight-spans-the-changeover` is also new at two players.

## Review checklist

1. **A campaign level's action?** No (see kinship). No campaign level asks a pair to launch on a
   clock so that it runs out under them.
2. **One barrier per element?** No element barriers. The turbine is the far key, and the lava pocket
   is Fire's seat.
3. **Order forced?** Air must cross first: the clock is unreachable until she has. Fire cannot be
   the keyholder and the passenger at once. Nothing stands in for the key plate (it lies over lava).
   Nobody rides beside anyone: the only carrier is Air's head. Holding the gate open with a head is
   answered by shortcuts 1 and 2.
4. **Invisible rule?** The wiring is on the two signs. The gate and the hatches move together where
   they can be seen, and the turbine's ring shows the clock.
5. **A quirk plus a walk?** No: two flights with opposite keyholders, and the trip home in between
   is only possible because the clock opened the hatches.
6. **Interchangeable roles?** No. The plate is over lava, and the flier/turbine is Air.
7. **Bookkeeping?** One key with two inputs, one gate, one landing.
8. **Padding?** The trip home is the cost of the rewind. It is one drop, one walk under the open
   hatches and one ladder. The clock is set so the script waits about 2.5 s at the gate, the slack
   a human pair needs.
9. **Demanding ending with no retry?** Flight 2 is retried in place: early drops into the pit
   (ladder back), late means a rewind (recovery cases 3 and 4). The ending after it is a head-stack
   up a 3-tile step, untimed.
10. **A gem each?** Fire's is at the near end of the pit, a trip down the ladder while Air is away
    (it also shows that the pit is safe and the ladder leads back). Air's is in the shaft under the
    plateau's ledge, on the long way home.
11. **A campaign name?** No (`tools/audit.mjs`).
12. **A gate held with a head?** Shortcuts 1 and 2.
13. **A rider where only the carrier should go?** The only carrier is Air in flight, and every place
    she can go is over sludge, the landing or the pit. Fire jumping off her mid-glide is covered
    above.
14. **A plate on a one-way ledge?** No. The key plate stands over lava on rock.
15. **Too long or abstract?** 25 s; a plate, a turbine, a gate and a landing.
16. **A wrong idea first?** Yes: hold the key until Air has landed; launch as soon as the clock is
    wound; send Fire over first.

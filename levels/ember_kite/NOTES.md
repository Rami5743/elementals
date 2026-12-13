# Ember Kite (`ember_kite`) — Fire + Air

**Introduces:** two kites that hold each other's doors. Whoever hangs pinned under the roof of a
draught has their feet in a plate and holds a door below, hands-free, for exactly as long as the
wind blows. Fire hangs in a gale out of his own lava and holds Air's gate; Air hangs in her own
breeze and holds the hatch out of Fire's shaft. Both winds run on clocks that Air starts: the
near turbine (only she turns it) and a timed button on the far side, where only she ever is.

Fire + Air, motor challenge on. Solved in 24.4 s (1467 ticks), par 3000 ticks (50 s).

## The map

- **Fire's shaft** (column 1, left edge): a gale (2.7) from his lava at the bottom to a roof
  thirteen tiles up, with the plate **kiteF** under the roof. Its only way in from the hall is a
  **crawl** one tile high that ends in two tiles of lava. Nobody can jump in a one-tile crawl, so
  only Fire, who stands on lava, gets into the column. At the top a one-tile **hatch** leads out
  onto the **roof corridor** with the **torch** and Fire's gem at its end.
- **Near hall**: the near turbine **T1** (gale, clock 180 ticks), the **gate** to the far hall,
  and in the floor the **trapdoor** over the exit pit with both doors. The torch opens the trapdoor.
  Air's gem sits in a notch in the hall's roof, over the way home.
- **Far hall**: Air's **breeze** (0.9, which lifts only Air) up a one-wide shaft to the plate
  **kiteA**, and beside its foot the timed **far button**, which blows **both** winds (clock 365
  ticks; a sign says so). kiteA opens Fire's hatch. Nothing on this side opens anything on the near side except
  Fire hanging in his shaft.

## The intended solution

1. **Fire walks the crawl into his lava**, beside the gale column. **Air stands on T1**: the gale
   blows, and Fire steps into it and is carried up to kiteF. The gate opens.
2. **Air steps off T1 and runs the hall** through the gate before the gale's clock runs out (run
   about 100 ticks, gate open 214 ticks after she steps off). The gale stops, Fire drops back into
   his lava, the gate shuts: he is stranded on the near side.
3. **Air presses the far button** and steps into her breeze. Both winds blow: Fire, back in his lava, rides up
   again, and Air rises to kiteA. **The hatch beside Fire opens.**
4. **Fire walks out over the roof**, lights the torch (the trapdoor over the doors opens), takes his
   gem two tiles further on, and **walks back into his shaft** before Air's clock runs out and the
   hatch shuts (errand about 140 ticks with the gem, hatch open 279 ticks). Back in the column he is
   held up by the gale until both winds stop; then both drop: Fire into his lava, Air beside the button.
5. **Air presses the far button again** and runs for home: the breeze she leaves behind does nothing, but the
   gale lifts Fire to kiteF once more and the gate opens for her. She jumps for her gem under the
   notch and drops into the pit.
6. The gale's clock runs out, Fire drops into his lava, walks out of the crawl and drops into the
   pit. Both are in their doors.

## Why each player is needed

- **Fire** is the only one who can stand in the lava at the foot of the gale, so he is the only
  possible kite for Air's gate, both ways. He is also the only one who can light the torch that
  opens the exits.
- **Air** is the only one who can turn the near turbine, so the gale is hers to keep. With Fire
  hanging in it, she is the only one free to cross, so from then on she is the only one who can
  reach the far button. And she is the only one the breeze lifts, so only she can hold the hatch
  Fire needs. `check` confirms that neither can
  finish while the other waits in their door.

## The insight

**The door is held by whoever hangs in the wind, and the wind belongs to the other player.** Fire,
the one who cannot fly, is the first kite. Air, the flier, has to run. Keeping the wind (a turbine or
a button on the ground) and using the door are two places, so every crossing is made on a clock, and it
strands the kite who made it possible. In the middle both have to be in the air at once, on one
clock that Air started by pressing her button and stepping into her breeze. And Fire's way out of the sky is a round trip:
he has to come back in, because he is needed up there once more as the kite for Air's way home.

Requirement check (references/difficulty.md): eight dependent steps in three states of the map
(Air across / torch lit / both home); two mechanisms that work on each other (the gale-kite opens
the breeze-kite's way, the breeze-kite opens the gale-kite's way); an interlock (each crossing
strands the kite who held it, and Fire's errand is spent against Air's clock); a counter-intuitive
step (Fire, having got out on to the roof, must go back into the shaft he just escaped); one resource
with several claims (the far button's single clock carries both kites and Fire's whole errand, then the trip
home).

**Length.** 24.3 s, under 30. The further phase I tried was a separate last gate on Fire's way to
his own door, held by Air flying her breeze a second time on its own clock. It was the same action
as step 3 again with nothing new to decide, so it was padding. I also tried Fire coming down a long
drop into the far hall and racing Air's clock to that gate. It added about 6 s of walking and no
decision, so I took it out. A first draft also had a second far turbine that kept only Fire's gale.
It only added a 5 s wait at the end and had no job once one far switch blew both winds, so it was
removed. The far switch is a timed button, not a turbine, because nobody but Air ever gets to the
far hall: a turbine there would only have been a second Air-only part with nothing to filter.

## Motor

Two timed moments, each retried in place, both measured with the solution:

- **Air's first run** (step 2): the gate stays open 214 ticks (3.6 s) after she steps off T1; the
  run takes about 101 ticks, 113 ticks (1.9 s) to spare. Miss it and the gate shuts in front of her
  with nobody hurt: she walks back to T1 and the gale lifts Fire out of his lava again.
- **Fire's errand on the roof** (step 4): the hatch is open 279 ticks (4.6 s); out, torch, gem and
  back take about 139 ticks, 97 ticks (1.6 s) to spare. Without the gem there is about 2 s to spare.
  Miss it and the hatch shuts with Fire on the roof, where he is safe: Air drops beside the far button,
  presses it again and flies again.

The way home (step 5) runs on the same 365-tick clock and has 227 ticks (3.8 s) to spare. It is not a
precision moment. Retried the same way.

## Likely failures and how players recover

`recovery.mjs` plays four of these and wins every time with nobody dead (31–34 s):

- **Air dawdles and the gate shuts in front of her.** She goes back to T1. Fire is still in his lava
  and rides up again.
- **Fire lingers on the roof and the hatch shuts.** Air presses the far button again and flies again; the hatch
  opens and Fire comes back in.
- **Air flies before Fire is in his lava** (or Fire wandered off): the hatch opens for nobody. Fire
  walks back into the lava, Air waits for the wind to end and flies again.
- **Air dawdles on the way home.** She walks back to the far button and starts Fire's gale again.

Other wrong plans, recovered in the same way: Air tries to keep her own wind with T1 and be the
first kite. The lava at the end of the crawl stops her. She can't jump in a one-tile crawl, so
walking on means dying in plain sight, a few seconds from the start. Fire stays up as the kite and
waits for the hatch: it opens only when Air hangs in her breeze. Air goes home before the torch is
lit: the trapdoor is shut and she has to cross again.

Nothing in the level can be used up or lost. The turbine and the button can always be used again. The gale
always drops Fire into his own lava. The breeze always drops Air on the floor beside the far button. The torch stays lit. The only lethal tiles are the two tiles of lava at the end of the
crawl, which only Air could walk into, at the very start.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports each failing for the reason
given:

- **Air keeps her own wind and rides the gale herself** (so that Fire would be the one to cross):
  `air died` in the lava at the end of the crawl. The crawl is one tile high, so she cannot jump
  into the column, and only Fire stands on lava.
- **Fire waits under the roof while Air keeps his wind from the ground**, pressing the far button over and over
  instead of flying: `fire timed out waiting for the roof hatch`. The hatch answers only to kiteA.
- **Air holds the gate on her head for Fire.** The `?` note on the gate: it does close onto whoever
  stands under it, but Air is 28 px tall and Fire 30, so the gate she holds is too low for him:
  `fire timed out ... under the gate behind Air` at 15.7. The reverse never arises, because Fire is
  always in his shaft when the gate shuts. Propping it skips nothing either way: the gate only
  matters for the one who is crossing, and she is already through.
- **The `?` note on the hatch:** it closes onto whoever stands in it, but only Fire ever reaches it,
  and holding it open only lets him go back into his own shaft, which is what he must do anyway.
- **Riders.** Air can't carry Fire into his shaft: the crawl has no room for a rider. If Air carries
  Fire up her breeze, it is Fire's feet that press kiteA, which opens a hatch nobody is near.
- **The torch** can be reached only along the roof corridor, and the corridor only through the
  hatch.

## Review checklist (references/review-checklist.md)

1. Campaign idea: no. The nearest are Bellows and Flue (see Kinship). No campaign level holds a door
   with a body hanging in a draught, and none has two such kites opening each other's ways.
2. One barrier per element: no. One Air-only part (the near turbine) and one Fire-only filter (the
   lava under the gale). The torch is the errand, not a barrier, and nothing else is element-locked.
3. Order not forced: it is forced. The far button is out of reach until Air has crossed. The hatch
   opens only while Air hangs. The doors open only after the torch. Air gets home only while Fire
   hangs once more. One gate window serves one crosser, nobody can ride alongside anybody, and there
   are no objects to stand in for anyone.
4. Invisible rule: the plates hang in plain view under the two roofs, and the sign in the near hall
   says that hanging there holds the gate. The turbine and the button show their clocks. A sign
   beside the far button says it blows both winds.
5. Quirk as the whole level: no. Pinning under a roof is only the means. The puzzle is who can hang
   where, and fitting a round trip inside one clock.
6. Interchangeable roles: no. Lava, turbine, breeze and torch each belong to one element.
7. Bookkeeping: two winds, two plates, a gate, a hatch, a torch and a trapdoor, all in view.
8. Padding: walking is short. The only waits are Air hanging until her clock ends (about 1.3 s) and
   Fire hanging until the gale stops at the end (about 3 s).
9. Ending without retry: the last timed beat (Air's way home) is retried by pressing the button
   again.
10. Gems: one each. Fire's costs clock on the roof; Air's is a jump into a roof notch on the way home.
11. Name: Ember Kite, not a campaign name (`tools/audit.mjs` passes it).
12. Gates held by a head: answered under Shortcuts. Air holds the gate too low for Fire, and only
    Fire ever uses the hatch.
13. Riders: the crawl has no room for one; a rider in Air's breeze opens nothing useful.
14. Plates on one-way ledges: there are none.
15. Length: 24.4 s, every phase puzzle.
16. Wrong ideas: Air as the first kite, flying before Fire is in his lava, Fire waiting up there for
    a hatch that needs Air in the sky, going home before the torch.

## Novelty

`node tools/novelty.mjs ember_kite`: **PASS (invented)** with `kites-hold-each-others-door`, coined
here. Before coining it I tried, and dropped, ideas built on three behaviours I measured:
- a jump from a rising lift: it gains nothing, take-off speed is the same;
- a shutting drawbridge: it carries whoever stands on it at 4 px a tick, but every puzzle built on
  that came back to the changeover flight that Crosswire already uses;
- a flight across a gate-and-landing changeover: that too is already Crosswire's.
The core tag shares words with Crosswind Hoist's `each-ride-runs-on-the-others-key`. There, two lifts
power each other's rides: a turbine and a stone on a plate. Here nothing is powered by the other
player. Each player hangs in their own wind, and their body under the roof is the key to the
other's door. Both winds are on one player's clocks. The puzzle is having both kites up at once,
and making Fire's round trip fit inside that one clock.

## Kinship with the campaign

Nearest in the campaign: **Bellows** (Air holds the door for Fire, Fire lights the way for Air, back
and forth) and **Flue** (a gale strong enough for Fire). In Bellows the door-holder stands at a
switch. Here nobody stands anywhere: the door is held by a body hanging in the wind, out of reach.
The partner keeps that wind on a clock that starts the moment they step away to use the door, so
the holding and the using swap roles at every crossing. Flue lifts Fire as transport. Here the lift
is the job itself, and Fire has to go back up a second time for his partner's sake.

Nearest in this repository: **Kite Line** (3 players), where Air alone is the kite and the other
players take turns keeping her breeze. **Wick** (Fire + Air, motor), which also has a gale and a
torch Fire lights; there the torch is lit in flight as a passenger. **Crosswind Hoist**: see Novelty.

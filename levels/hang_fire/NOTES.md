# Hang Fire

**Introduces:** each player's slow fall holds the other one's key, and the one wind that makes
Fire's fall slow forbids Air's. Air gliding straight down sinks through a column of plates that
holds Fire's door; Fire walking off a bank into a thermal drifts through a plate that latches the
hatch over Air's home. One turbine runs the thermal *and* a wind up Air's shaft, so the two slow
falls can never share a clock.

Fire + Air (a thin pair). Motor: on, two precision moments, both the same kind (Fire through his
door while Air's glide holds it).

The map: both start in a low hall. A breeze (0.9, Air only) runs up the west wall to a gallery.
From the gallery a one-wide **glide shaft** drops to the level of the start hall; nine plates hang
down its upper part (rows 4–12) and hold **Fire's door**, a one-tile door at the end of a one-tile
tunnel that runs east from the hall past the foot of the shaft. **Air's home** is a hole two tiles
deep in the hall floor, under a one-tile **hatch**. The **turbine** stands on the gallery just past the shaft's mouth, and
drives three fans: a thermal (1.54) over the bank and the lava pit, the same thermal down in the
pit, and a 1.54 wind up the glide shaft. **Fire's home** is a pocket right above his door, on a
one-way ledge: he walks under it on the way out and jumps up into it from the doorway on the way
back. East of the door: a step, a floor, stairs up to the **bank**, ten tiles of **lava**, and a low
**far bank**. A wide plate (the **keys**) hangs over the lava at bank height; the hatch opens
(latched) only while the keys are pressed *and* the turbine is running. A tunnel at lava level
runs back west under the bank and the stairs. Two signs: "The turbine blows up this shaft too." and "Warm air holds you at the
height you left from."

## The intended solution

1. **Fire** walks through the tunnel to his door and waits beside it.
2. **Air** rides the breeze up, walks along the gallery and steps into the glide shaft. She glides
   with no direction: she sinks one steady 1.6 px a tick through the nine plates, and Fire's door is
   held for 3.0 s. **Fire** goes through. Air lands at the foot of the shaft and walks back along the
   tunnel and the hall (over the shut hatch) to the breeze.
3. **Fire** climbs the stairs to the bank and waits.
4. **Air** rides up again, hops over the shaft's mouth and **spins the turbine**. The thermal comes
   up over the pit, and the wind in her shaft comes up too, for seven seconds.
5. **Fire walks off the bank** (he does not jump). In the warm air he drifts out at the height he
   left from, through the keys: the turbine is running, so the hatch over Air's home latches open.
   He lands on the far bank.
6. **Fire** drops into his lava and walks home west along the lava tunnel under the bank, out by
   the stairs, and up the step beside his door. Meanwhile the turbine's clock runs out, and Air's
   shaft is calm again.
7. **Air** glides down the shaft a second time: through the plates (Fire's door is held again,
   and Fire goes through and jumps up into his home), lands at the foot and walks west along the
   tunnel into hers, through the hatch that is open now.

## Why each player is needed

- **Air** is the only one who rises in the breeze, the only one who glides, and the only one who
  turns the turbine. Nothing else can sink slowly through the plates in her shaft: Fire falling down
  it would hold his door for a fraction of a second, and he cannot get up there anyway.
- **Fire** is the only one who survives the lava pit, so he is the only one who can be over the keys
  at all, and the only one with a way home (the lava tunnel) after the crossing. Air in the thermal
  would climb, not drift.
- Air cannot reach the keys (they are on Fire's side of his door), and Fire cannot reach the plates
  in the shaft (from the foot of the shaft his jump stops 12 px short; the tunnels on both sides of
  the foot are one tile high, so nobody stands on anybody there). `check`'s co-op tests confirm
  both.

## The insight

The turbine is one resource with three claims on it, and they disagree: Fire's crossing needs it
**on**, and both of Air's glides need it **off**. So Air must glide *first*, although the turbine is
the thing standing right beside her the first time she reaches the top; then climb again to spin it;
and then she must wait for the wind it raised to die before she can glide home, which is just the
time Fire needs to come back along his lava. The second insight is Fire's: the plate is at the
height of the bank, and in warm air you stay at the height you leave from. A jump carries him to
his apex first, and he sails over the keys without touching them; stepping off the edge is the way
to fall slowly *through* them.

Order of the map, three states: before the first glide (Fire shut in the west), between the glides
(Fire east, hatch shut, turbine unspent), after the crossing (hatch open, Fire east again, wind
dying).

## Likely failures and how players recover

All five are played out in `recovery.mjs` (`node levels/hang_fire/recovery.mjs`): each makes the
mistake, carries on, and wins with no death.

1. **Air spins the turbine first.** Her shaft blows her back up out of its mouth for seven seconds.
   Once it is calm she glides down for Fire; but by then the thermal is gone, so she climbs again and
   spins a second time once Fire is on the bank. Costs about 8 s.
2. **Fire jumps into the thermal.** He sails over the keys and lands on the far bank with the hatch
   still shut. He drops into the lava, walks home under the bank, climbs back to the bank, and Air
   (who is still at the top, beside the turbine) spins again. Costs about 9 s.
3. **Air glides home too early**, while Fire is still on the far bank or in the lava tunnel. She
   walks into her home and his door opens for nobody. She jumps out (two tiles deep, under a hall
   three tiles high), hops back over it, rides the breeze up and glides again when he is at his
   door. Costs about 10 s.
4. **Fire is not at his door the first time.** Air walks back, rides up and glides again. Costs
   about 10 s.
5. **Fire steps off the bank before the turbine is spun.** The pit is cold and he drops into his
   lava; the keys count only while the turbine runs, so nothing latches. He walks home under the
   bank and climbs back to the bank. It costs nothing here: he falls while waiting for Air anyway.

Anyone who walks into Air's home by mistake (Fire, wandering west after his door) jumps straight
out of it: its rim is a two-tile jump and the hall above is open.

Nothing can be lost: the breeze always runs, the turbine can be spun any number of times, the lava
tunnel always leads Fire home under the bank, Air's home is an open hole anyone can jump out of,
and the only latched thing (the hatch) only ever helps. The only thing in the level that kills is
the lava, and only Fire can ever reach it: Air never gets past Fire's door (it opens only while she
is in her shaft).

## Timed windows

Measured from the replay and with `win.mjs`-style probes (travel time from each spot to through the
door, set against how long one glide holds the door):

- **Fire's door, on the way out.** One glide holds the plates for 178 ticks (2.97 s). Waiting beside
  the door Fire has 2.58 s to set off and still get through; from the mouth of the hall, 2.08 s. (From
  the far end of the hall, 1.25 s; but that is nowhere anyone waits for a door they can see.)
- **Fire's door, on the way home.** Same opening. Waiting on the step beside the door, 2.53 s; from
  the floor below the step, where he comes out of the lava tunnel, 1.95 s.
- **Synchronisation.** There is none to hit: Fire stands still at his door and Air glides when she
  is ready; the window above is all there is.
- **The thermal** runs 420 ticks after Air leaves the turbine; Fire's drift takes about 100, so he
  has about 5 s to step off. Not a precision moment.
- `check` warned, in an earlier draft, that the door "stays open only 0.7 s, even with everyone else
  waiting": its test idles every other player from the moment Fire steps into the doorway, and an
  idle Air stops gliding and drops. With the nine-plate column the warning no longer appears.

At most two precision moments: the two door passes above. Both are retried in place, in the default
mode: a miss costs one more breeze ride and one more glide.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports why it fails:

- **One spin for both** (Air spins on her first trip, glides when the wind drops, Fire goes out):
  fails with Fire waiting for a thermal that has already gone. The wind in the shaft is what forbids
  it.
- **Fire jumps into the thermal** instead of walking off: he sails over the keys; the hatch stays
  shut and Air can never get home.
- **Fire jumps for the keys from his lava**, thermal blowing: from the lava his head stops 44 px
  under the plate.
- **Fire drops through the keys while the pit is cold** (a running jump off the bank into the pit, a
  walk off it): the hatch needs the turbine as its second input (`required: 2`), so a cold fall
  through the plate does nothing. This was a real hole in an earlier draft, where the latch took any
  touch.
- **Fire jumps for the shaft's plates from its foot**: his head stops 12 px under the lowest plate.
  The tunnels on both sides of the foot are one tile high, so nobody can climb on anybody there.
- **Air hangs in the shaft's wind over the plates** (one spin, she bobs at the top of the wind
  while Fire waits): the wind carries her up out of the shaft's mouth, above the top plate's strip
  (a plate senses only the bottom 8 px of its tile), so the door stays shut.

`check`'s **? note**: Fire's door can be held open by whoever stands under it as it closes. It
skips nothing: whoever props it is in the doorway, so cannot also be crossing the pit, spinning
the turbine or gliding; and Fire's home is entered by jumping *up* from the doorway, which a door
resting on his head forbids. Air's hatch is latched, so it is never held.

Two holes found and closed while building: the hatch first latched on any touch of the keys, so
Fire falling through them in the cold opened it (now `required: 2` with the turbine); and Air's home
first sat under the foot of her shaft, where standing on the shut hatch already counted as being
in her exit (the exit rectangle covered it), so the walk-off could be skipped. Her home is now a
hole in the hall floor, whose exit lies wholly below the hatch.

## Kinship with the campaign

- **Thermals** (`l36_thermals`): "This updraft could never lift Fire. But jump into it, and you come
  down much later." The same physics, used the other way round: here the jump is the *mistake*. A
  jump carries Fire over his key; he has to step off the edge to drift at the height of the plate.
  And the drift is a key for the partner, not a crossing for himself.
- **Slow Fall** (`l87_slow_fall`): "In this draught you sink slowly, and while you sink, your partner
  has a bridge." The nearest in spirit: a slow sink holds something for the partner. Here it runs
  both ways, with two different kinds of slow fall (Air's glide down a shaft, Fire's drift across a
  pit), and the level is about the conflict between them: the turbine that gives Fire his drift
  takes Air's glide away, so the order of spin and glides is the puzzle.
- **Keep It Spinning** (`l88_keep_it_spinning`) has a turbine clock powering a ride; here the clock is
  something to *wait out*, not to keep alive.

## Novelty

`node tools/novelty.mjs hang_fire`: **PASS (invented)**, with two new keys:
`slow-fall-is-the-partners-key` and `warm-air-forbids-the-glide`, plus `hover-is-the-sand-glass`
(unused at two players), `timed-window` and `twist-order`. The tool's nearest two-player levels by
ingredients are Handover, Crosswind Hoist and Selective Draught. The core-tag word warnings of the
first draft pointed at Ember Kite ("two kites each hang to open the other's door"), which is the
closest idea in this repository: there two kites hang *together* in two winds that one turbine
keeps, and Fire runs an errand while Air's clock lasts. Here nobody hangs still and nobody is held
up: both keys are held by falling, the two falls are of different kinds and happen at different
times, and the one turbine *forbids* Air's fall while it enables Fire's. Played straight after Ember
Kite, the question is a different one: not "how long does the wind last" but "which fall first, and
when may the wind be raised".

## Length

29.5 s, just under the 30 s aim. The return phase (Fire's crossing opens Air's home, and her second
glide lets him into his) was added for length and is all puzzle. Two further phases were tried and
dropped:

- **Air's home across the pit, reached by riding the thermal.** Not real: from the bank Air glides
  to the far bank without any thermal, and boosting off Fire reaches any perch above it, so the ride
  was optional travel; and an Air left on the lava side with the wind gone would have had no way back
  up to the turbine.
- **A second crossing for Fire by a jumping drift**, to a home that only a high drift reaches (so he
  would need both ways of falling). The landing that the walk-off needs puts any such perch within
  reach of a cold jump from the far bank, and it was the same pit crossed again with a different
  button held: travel, not a decision.

## Review checklist

1. Campaign idea? Nearest are Thermals and Slow Fall (above); what a player does here (choose the
   order of glide, spin, glide; step off rather than jump) is in neither.
2. One barrier per element? No element barriers at all: every lock is a plate held by a fall.
3. Order forced? Spin before the first glide fails (shortcut 1); glide-home before Fire's return
   strands nobody but costs a loop (recovery 3); the hatch cannot be opened cold (shortcut 6).
4. Hidden rule? The two signs name the two rules (the turbine's wind in the shaft; warm air holds
   your height); the shaft's wind is visible as a fan.
5. A quirk as the level? The quirks (glide sink speed, the thermal's level drift) are tools; the
   puzzle is the turbine's three claims.
6. Interchangeable roles? No: breeze, glide and turbine are Air's; lava and the drift over it are
   Fire's.
7. Bookkeeping? Three switches, all visible from where they matter.
8. Padding? The two breeze rides are each followed by a decision; the walk home along the lava is
   the time the wind needs to die.
9. Demanding ending with no retry? The last beat (Fire through his door during the second glide)
   is retried by another breeze ride and glide (recovery 3).
10. A gem each: Air's high in the gallery (one jump), Fire's above the far bank (one jump).
11. Name: no campaign level is called Hang Fire.
12. Gate held with a head: answered above.
13. Rider on a head: the tunnels at the shaft's foot are one tile high; nobody rides anybody into
    the shaft, or boosts anybody up it.
14. Plates on one-way ledges: none.
15. Length 29.5 s, every phase puzzle.
16. Wrong plans exist: spin first; jump off the bank.

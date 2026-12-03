# Out of Step — notes

**Introduces:** a middle car that can keep step with only one neighbour. Three loop cars on one
beat carry riders through a sealed tunnel, handing them on only where two cars' ends meet at the
same moment. The outer cars are fixed half a beat apart, so the middle car is always in step with
exactly one of them, and stopping it for half a beat swaps which one.

Group: Fire + Water + Earth + Air. Motor challenge: **on** (the retunings: two players hold their
keys together and let go on the half beat, by eye).

## The layout

- **Near bank** (x = 1-8). A room five tiles tall. Earth's key is a heavy plate on the floor (x=5).
  Fire's key is a plate at the far end of a one-tile-high pocket floored with lava (x=1, lava at
  2-3, Fire's gem at 2): nobody else can wade in, and nobody can jump in a tile-high pocket.
- **The tunnel** (x = 9-29, row 13). One tile high and sealed in rock, over a strip of sludge. Nobody
  can jump in it, so nobody passes anybody, nobody hops a gap and Air cannot glide. Three loop
  cars, each two tiles wide, run the same 5-tile path at 1.5 px a tick with a 210-tick pause at
  each end, one beat every 636 ticks:
  - **Car A** (9-15) from the near dock to the first meeting (m1, x=15|16).
  - **Car B** (16-22) from m1 to the second meeting (m2, x=22|23). Earth's gem hangs over it at
    x=19.
  - **Car C** (23-29) from m2 to the far dock.
  Car B is wired to all four keys, inverted, `required: 2`: it runs unless **any two keys** are held
  at once, and then stands still where it is, pause clock included.
- **Far bank** (x = 30-38). Air's key is a turbine at x=31; Water's key a plate at the end of a
  one-tile-high pocket floored with water (x=38, water at 36-37, Water's gem at 37). The four exits
  stand at x = 32-35. Air's gem is high in the room (x=33, y=9), reached with Air's jump.
- Checkpoints on both banks.

## The intended solution

At the start car A and car B are **out of step** (A reaches m1 as B reaches m2) and car B and car C
are **in step** (both reach m2 together). Cars A and C never change: they are always half a beat
apart, so B can be in step with one of them and never both.

1. **Retune 1 (near bank).** Earth stands on the heavy plate, Fire wades to his key and stands on it.
   With two keys held, car B stops. They hold it for half a beat (about 5.3 s) and let go: now
   **A and B are in step** — and B and C no longer are.
2. Water and Air ride car A out (Water in front, as she goes furthest on the far bank), and at m1
   step across onto car B.
3. **Retune 2 (near bank), with the riders aboard B.** Earth and Fire stop car B again for half a
   beat. Now **B and C are in step**, A and B are not.
4. At m2 Water and Air step onto car C and ride it to the far bank. Water wades to her pocket (gem);
   Air jumps for its gem and waits by the turbine.
5. **Retune 3 (near bank).** Earth and Fire are now stranded: the step they just made faces away from
   them. They stop B for half a beat a third time, putting **A and B back in step**, and ride car A
   out themselves (Earth in front), crossing onto B at m1 (Earth's gem on the way).
6. **Retune 4 (far bank).** With Earth and Fire aboard B, nobody on the near bank holds a key any
   more. Water stands on her plate, Air touches the turbine, and they stop B for half a beat: **B and
   C in step**. Earth and Fire cross at m2, ride C home, and everyone walks into their doors.

Recorded solution: 61.0 s. Par 180 s.

## Why each player is needed

Car B stops only for two keys at once, and the keys sit two per bank: Earth's and Fire's on the
near bank, Air's and Water's on the far one. Each pocket or plate admits exactly one element (a
heavy plate, a lava pocket, a turbine, a water pocket), and there are no crates or stones in the
level to stand in for anyone.

- **Earth and Fire**: at the start nobody is on the far bank, so the first two retunings can only be
  made with the two near keys, by these two together. Neither can do it with any other partner.
- **Air and Water**: whoever crosses last is aboard car B during the final retuning, so it has to be
  made by two keys whose holders are not aboard. Earth's and Fire's keys are on the near bank,
  behind the last crossers, so the last retuning needs Air *and* Water on the far bank. With either
  of them missing car B can never be stopped for the last pair.

The forced order follows: Air and Water cross first, Earth and Fire last. It is not readable off the
map; it falls out of where the keys are once you see that the last crossers cannot hold a key.

## The insight

The middle car does not *connect* the tunnel; it connects one side of it at a time. Fixing the near
meeting breaks the far one, so every crossing is two retunings with the riders waiting aboard the
middle car in between — and the pair who tune the first crossing from the near bank strand
themselves by finishing it.

**The interlock:** retune 2 costs Earth and Fire their own way out. They have just put A and B in
step, which is the only thing that lets them leave, and they must take it away again (counter-
intuitively, by stopping the car a second time) to get the first pair off B. They then have to
retune it back for themselves and rely on the far pair for the last step.

**One resource, several claims:** the single phase of car B is wanted at m1 by whoever is on car A
and at m2 by whoever is on car B, and it can only ever serve one of them.

## The motor challenge

Each retuning is a hold of half a beat (318 ticks) by two players together, let go by eye: the cue is
visible, car B should come out of the stop as the *mirror* of the neighbour it is to meet. Measured
with the scripts: a retuning held anywhere from about 150 ticks short to about 100 ticks long still
lets both riders step across, a release window of about four seconds. A miss costs one beat, never
the level: the cars come round again, and the next stop corrects it. The hand-over itself is a
two-tile walk during a 210-tick pause.

## Likely failures and how players recover

- **Earth (or Fire) rides out first.** The near bank is then left with one key and nobody can stop
  car B at all. The rider rides back (the car they came by is still in step) and tries again.
- **Everyone piles into car A after retune 1.** Car B holds two; the others are stuck on car A, and
  nobody is at a key for retune 2. Ride back to the near dock and send only Air and Water.
- **Earth and Fire cross together after retune 3 while Air or Water is not yet at their key.** They
  wait aboard B, riding back and forth between m1 and m2, until both far keys are held.
- **Stepping off at a near miss.** The cars are never closer than their ends at the same moment; a
  rider who walks off early falls into the sludge; there is a checkpoint on each bank, and the
  cars and keys are all still there to try again.
- **Wrong length of stop.** The cars visibly fail to meet; stop B again (a stop of a whole beat
  changes nothing, so the correction is always "more" or "less" of half a beat).

Nothing in the level can be used up, so no state is unwinnable: a lone Air or lone Water left on the
near bank (the only position with too few keys) can never arise, because the crossing before it
would itself have needed that player's key.

## Shortcuts that were closed

- **Jumping or gliding a gap between cars.** The tunnel is one tile high: no jump at all, so Air
  cannot glide and nobody hops from car to car. Scripted: *nobody stops the middle car; Water steps
  off car A at the meeting anyway* — Water dies in the sludge.
- **One far key is enough.** The middle car wants two keys at once. Scripted: *Air goes home; Water
  alone holds the far keys for the last crossing* — Earth and Fire stay on car B for 6000 ticks.
- **Someone else on a key.** Every key is behind its owner's liquid in a tile-high pocket, or is a
  heavy plate (Earth only, and there are no stones or crates), or a turbine (Air only).
- **Going over the tunnel.** Rock above and below; the tunnel is the only way across.
- **A body jamming a car.** The cars run in the deck row; riders stand in the row above, so nobody can
  stand in a car's way.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (`l33_ferryman`): a gondola that crosses while enough
switches are on, with players on the wrong side. Ferryman's switches *move* the car; here the keys
only ever *stop* it, and what they change is not where the car is but when — its phase relative to
two cars nobody controls. In this repo, Phase Rendezvous and Silence Convoy also turn on the
relative phase of two moving clocks, but there the phase opens gates through contacts; here it is
the hand-over itself, and the property that matters (one middle car can be in step with only one
side) has no counterpart in either.

Tried first and kept: this is an invented idea (`middle-car-keeps-step-with-one-side`), and
`node tools/novelty.mjs out_of_step` reports PASS (invented).

# Hourglass Well: design notes

**Introduces:** a well that is a queue. It is one tile wide; you can get into it only at the top
(drop through the hole in the hall floor onto whoever is already in it) and out only at the bottom
(walk out through a crawl one tile high, which scrapes everyone above off the one leaving). So the
first one in is the first one out, and every time the foot walks out the whole stack sinks exactly
one storey, each body onto the plate one storey lower than the one it was holding. The plates in
the well's wall are therefore read as a timetable: what stands at storey 3 after the first person
has left was decided by the order the well was loaded, and the people who need that key are the
ones already outside, waiting for the stack to sink onto it (`stack-sinks-a-storey-when-the-foot-leaves`,
coined here).

Fire + Water + Earth + Air. Motor challenge off: no jump wider than two tiles, nothing timed that a
player has to race (the one timed button is a back door that only lets Water out of her own room),
and every key waits for the players. Solution 43.6 s, par 90 s (twice the solution, rounded up).

## The map

- **The hall** (rows 1-3, start). A hole in its floor at x6 is the top of the well.
- **The well** (x6, rows 4-13, floor row 14). Ten tiles deep, so no top of any stack, even Air on
  three others, can jump back out or into the tunnel at row 6. Keys hang in its wall:
  - storey 3 (row 11): a **heavy** plate, storey 2 (row 12) a light plate, storey 1 (row 13) a light
    plate, all three wired to **Fire's lift**, which runs only while all three are held;
  - storey 2 (row 12): a second **heavy** plate, wired to **Water's door**.
  The foot leaves through a crawl at row 13 into a shaft that drops seven tiles to the rooms below.
  Nobody climbs back up it (its foot is reached through a crawl, so no ladder of heads can form).
- **The left room** (x3-7): the **torch** (x4, five tiles up: Fire reaches it from a partner's
  head, never alone; it opens **Air's door** for good) and the **flames** (x2) that seal the foot of
  the **warm draught**.
- **The warm draught** (x1, a 1.54 thermal fifteen tiles tall) lifts Air, alone or with one
  passenger, and nobody else. At its top a small chamber with a one-tile **pocket** in its floor
  (a passenger can stand aside there), then a one-tile tunnel into the well at row 6. The hall
  above cannot reach the chamber, so the draught is a road up only, and only for Air.
- **The right room** (x11-22), joined to the left room under the shaft. Earth's exit stands in
  it. Two steps lead to two one-tile corridors: row 17 to **Water's door** and her exit, row 15 to
  **Air's door** and her exit. A tunnel at row 19 runs under the steps to **Fire's lift** (x36,
  one tile wide, ten tiles up to his exit). Sign: "The lift runs while three stand in the well,
  Earth on top."
- Inside Water's corridor, five tiles past her door, a **timed button** opens her door from the
  inside for 5 s, so she can always let herself out again.

## The intended solution

1. **Fire, Water and Air go down the well one at a time** (each drops in, lands on the well floor,
   walks straight out of the foot and falls to the rooms). The well is just a chute so far.
2. **Fire climbs onto Water's head and lights the torch.** Air's door is open for good.
3. **Water douses the flames** at the foot of the warm draught.
4. Fire walks through the right room and the row-19 tunnel and **waits on his lift**.
5. **Water climbs onto Air, and Air flies her up the draught** into the chamber.
6. **The second load:** Water drops into the well (storey 1), Air drops onto her (storey 2), and
   only then **Earth drops in from the hall onto both** (storey 3). All three lift plates are held:
   the lift carries Fire up and he steps into his exit.
7. **Water walks out of the foot.** Air sinks to storey 1, Earth to storey 2: the heavy plate there
   opens Water's door, and she goes home along row 17.
8. **Air walks out**: Earth sinks to the bottom. Air's door has been open since the torch; she goes
   home along row 15.
9. **Earth walks out** and stands in his exit in the right room.

## Why each player is needed

- **Fire** is the only one who can light the torch, and Air's way home stays shut without it. He
  can only reach it standing on a partner, so the torch has to be lit down in the rooms with a
  partner beside him, before the second load: once his lift runs he is gone.
- **Water** is the only one who puts out the flames, and the warm draught is the only way back up
  to the well. And she is the floor of the second load: her door opens on Earth at storey 2, so
  she has to be under Earth and leave first.
- **Earth** is the only weight for the heavy plates. He is the key twice over: at storey 3 he sends
  Fire's lift up, at storey 2 he lets Water in. He has to be the last one into the well.
- **Air** is the only one the warm draught lifts. Nobody else ever gets back to the top, so
  whoever has to go round again goes round on her head. She is also the middle of the second load:
  without a second body under Earth he would stand at storey 2, not 3.

## The insight

The well only drains: whoever leaves lets everyone above sink one storey, and nobody inside can
change their place. So the order you load it in is a programme that runs as people walk out of
the bottom, and the keys it holds are for the people already outside. Earth must be at storey 3
while Fire waits on his lift, so two bodies must be under Earth and Fire must be out; Earth must
then be at storey 2 while Water waits at her door, so the one under the other is Water, and she
leaves first. That load (Water, Air, Earth) cannot be dropped straight from the hall, because
Fire also needs a partner beside him in the rooms to reach the torch before his lift takes him
away, and that partner must be in the second load. So Water goes down, and comes back up on Air.

## Likely failures and how players recover

Nobody can die in this level: it has no liquid at all, and no fall hurts. A mistake costs time;
`recovery.mjs` plays the three below and wins each one.

- **"Earth is the key, so Earth goes in first."** He is the foot, so he is the first one out, and
  stands below with nothing to press. Air flies him back up; he steps aside into the pocket in the
  chamber floor while Air goes down the well again (walking straight out of the foot) and fetches
  Water; then the second load goes in as Water, Air, Earth. (Recovery case 1.)
- **The second load the wrong way round** (Air, Water, Earth). Fire rides home, Air walks out and
  home, but when Water walks out Earth sinks past storey 2 to the bottom and her door stays shut.
  Earth walks out, Air comes back from her room and flies him up; Air drops into the well and Earth
  onto her, which puts Earth at storey 2, and Water goes home. (Recovery case 2.)
- **Air flies up alone and drops in**, forgetting her passenger: she is alone at the bottom of the
  well. She walks straight out again and fetches Water. (Recovery case 3.)
- **Nobody comes back up: Fire goes straight to his lift and the hall loads Water, Air, Earth.**
  Fire and Water get home, but the torch was never lit, so Air's door stays shut. It is recoverable
  (Water lets herself out with her back-door button and douses, Earth is flown up, the second load is
  rebuilt with Fire on the lift ready to come down and light the torch), but it is the long way, and
  the plan players should learn to avoid. The shortcut script below plays it to the shut door.
- **Fire tries the torch alone**: it is a body's height out of his reach.
- **Somebody drops Water in on top of Earth, or Earth in early**: Earth is the foot, or the wrong
  key is under him; walking out of the foot always works, and Air can always fly anyone back up
  once the flames are out.

## Shortcuts that were closed

All three are in `shortcuts` in solution.mjs, and `check` reports each one failing:

- **Nobody comes back up** (Fire alone to his lift, the hall loads Water, Air, Earth): fails at Air's
  door, because the torch needs Fire and a partner together in the rooms below.
- **Earth hops at the foot of the well to pump Fire's lift.** With only the storey-3 plate on it,
  this worked: measured, Earth hopping alone at the bottom spends most of each hop across the
  storey-3 plate and walked the lift to the top. So the lift wants all three storeys held at once;
  a hopping Earth never presses storey 1 and storey 3 together (probed for every hop length, alone
  and on a partner: the lift never left its notch). The script hops for 2400 ticks and the lift
  stays down.
- **Fire lights the torch alone**: twelve jumps, straight and to both sides, never reach it.

Also checked by probe (scratchpad, not shipped): no top of any stack of two or three, of any element,
can jump out of the well or into the return tunnel; Fire, Water and Earth alone never rise in the
warm draught. The well was three rows shallower in the first build, and the gem search found Earth
jumping from storey 3 into the tunnel and out to the draught: that is why it is ten deep now.

The two `?` notes from `check`:

- **Air's door** opens from the torch, which stays lit: holding it with a head skips nothing.
- **Water's door** (opens while Earth stands at storey 2): held by a partner's head it would let
  Water through later than her key allows. It skips nothing: the abstract model of the level
  (every load, exit, flight and door-holding) still needs Water's return trip with holding allowed,
  and its shortest solution is unchanged. Earth hopping at the bottom of the well also presses the
  storey-2 plate, which only makes "Earth at storey 1" do what "Earth at storey 2" does; the model
  with that allowed is unchanged too.

## Kinship with the campaign

The nearest campaign level is **Lend a Hand** (`t03_lend_a_hand`): a ladder of heads, and a lift
for whoever stayed below. Here nobody climbs anybody to get somewhere (the only head anyone stands
on is Water's, for the torch); the stack is built by falling into a well, it is read by plates while
it stands, and it is taken apart only from the bottom. The other relative is the kit's **Flue**
example (Fire lights a torch that a draught depends on): here the torch opens a door, and the draught
is a road that only Air can take, with one passenger.

In this repo, **Stand-Ins** (2 players) built the first well read by storey, with objects dropped
in a fixed order; this level's new part is that the well drains from the bottom while people
outside use its keys, so the load is a timetable rather than a combination, and getting the order
wrong is mended by going round again. The novelty check passes as **invented**. It also notes core
tags that share words with Falsework's and Astride's (`load`, `each`, `owner`); the puzzles share
nothing: Falsework is two half-bridges holding each other up, Astride a pair of keys in each pit.

# Handover

**Introduces:** a change of carrier in mid-flight. Air glides Fire over the hole, and beyond it the
only floor is Fire's lava, so Fire has to step off early and drop into a one-tile lava notch, and
Air, sinking and unable to climb, has to come down on his head. The ferry becomes the passenger
inside one flight.

Fire + Air, motor challenge. Solved in 21.2 s (par 45 s). One timed window (the handover, 2.3 s);
one precision moment (the same handover: Fire's drop and Air's landing on him).

## The intended solution

The level is one journey on which the two-body stack has to be turned over at every change of
floor: on dry ground, at a seam, and finally in the air.

1. **The lava ford** (two tiles of roof, four of lava, too long for Air's hop under that roof). Air
   hops onto Fire's head and he wades her across.
2. **The shelf.** On the dry shelf Air steps off ahead and Fire climbs onto *her* head (three tiles
   of headroom here), because next comes
3. **the mist ford**, Air's liquid, which she wades with Fire aboard.
4. **The seam.** Mist runs straight into lava with no dry tile between them. Fire steps forward off
   her head into a lava notch under an overhang lip, and Air hops onto his head. The lip stops an
   overshoot and drops her onto him; a short hop lands her back on her mist. This is the
   handover's geometry on the ground, at no risk. (Air's gem hangs in the headroom above the
   notch: a straight hop from his head.)
5. **The lava run** to a second dry spot, where they turn over again: Air under, Fire on top.
6. **The thermal.** Air wades the last mist into the shaft and presses the timed button at its foot.
   The 1.54 thermal runs for four seconds and lifts Air with Fire on her head to the roof.
7. **The flight.** Air glides out over the hole at 3.4 px a tick across and 1.6 down. The far side
   of the hole is lava against an overhang: Air cannot stand on it, and Fire cannot reach it
   from the top of the thermal (he falls two tiles short). So he rides out a little way and
   **steps off early**, drops, and the overhang face stops him over the one-tile notch.
8. **The catch.** Air brakes right beside the notch and sinks along the overhang onto his head. The
   lip lets her slip under it only six pixels below his head line, so if he is there, she lands on
   him.
9. **The far room.** Fire wades her through the two-tile lava tunnel. He jumps (with her aboard)
   to light the torch over the lava, which starts a breeze. In the breeze Air is lifted off his
   head to the turbine at the top of the room. Fire takes his gem with a jump while she rides up.
   Then he **steps out of the breeze** against the face over the tunnel mouth, because she cannot
   come down onto him while it holds her up, and she sinks the whole height of the room onto his
   head. The turbine has started a gale in the hole and given the niche door one of its two keys.
10. **Up and in.** Fire wades her back to the notch and steps into the hole, which is now a gale. Both
    rise. On the way up Fire lights the torch hung in the wind (the door's other key), goes into
    the niche first, since his door is the far one, and Air follows.

## Why each player is needed

- **Air** is the only one who glides and the only one a 1.54 thermal lifts, so she is the only way
  over the hole, and with Fire on her head the only way up for him. She wades the mist with Fire
  aboard, and she alone works the far room's turbine.
- **Fire** is the only one who stands in lava, so out past the hole he is the only floor Air has.
  He carries her over the ford, through the tunnel and up the gale, and he lights both torches (the
  breeze, the door). His drop and her landing *are* the handover; nobody else can be either half.

## The insight

The ride has to be given up while it still looks safe. Air sinks the whole time she glides, and
the height she has when Fire steps off is the time he has to get under her, so the right moment is
as soon as he can reach the notch, not as late as he dares. And she is not landing *somewhere*:
past the hole, lava is his floor, and he is hers.

## Likely failures and how players recover

Every miss falls into the cellar under the hole, whose gale lifts you back into the start room
behind the lava ford. A mistake costs one more trip round, never the level. `recovery.mjs`
plays five of them to a win:

- **Fire stays on too long.** Air is too low to drop him and still reach his head. She turns back
  over the hole and sets down in the cellar with him aboard. Home, and fly again.
- **Fire steps off too early,** over the hole: he lands in the cellar, and Air, who has nowhere to
  land, dives after him.
- **Air rides the thermal alone** from the second dry spot: she has to dive into the hole. Fire is
  shut in between two strips of mist, and drops through the one-way floor of the dry spot into the
  cellar. (Before that floor existed this was a soft-lock.)
- **Fire waits in the breeze:** she hangs over his head and cannot land. He steps out, she comes
  down.
- **Air pushes at her door before the door torch is lit:** it stays shut. She slides down the notch
  column back onto Fire, and they go up again once he lights it.

Other recoverable states: Air waiting too far back over the hole simply shortens the window (1.3 s
instead of 2.3 s). If the thermal's four seconds run out mid-climb, the pair drops back onto the
mist at its foot and she presses the clock again. If Fire falls into the hole while Air is at
the top of the far room, she drops down the far shaft into the cellar and they meet there. A
checkpoint stands on the second dry spot, just before the thermal.

Only two deaths remain, and both are deliberate rather than mistimed: Air walking off Fire's head
into lava, and Air sinking past Fire's side into the notch when he is not in it. The overhang
makes the second impossible while he stands there.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms that it fails:

- **Fire steps off Air while she hovers at the top of the thermal.** The hole is seven tiles wide.
  Measured, his feet pass the notch's top 62 px short of it, and he falls into the hole.
- **Fire boosts off a jumping Air from the cellar onto the notch.** The notch is eight tiles above
  the cellar floor and a two-player boost reaches about 7.4. Six tries fail. The far room's lava,
  over the far shaft, is eight tiles up too. The dry spot's one-way floor is only four tiles up, and
  a boost does go through it, but the cellar is reached only through the hole or that floor, both
  past the opening. So it's a quicker way back after a miss, not a shortcut (the gale that brings
  you into the start room only lifts, so nobody can go down into the cellar from the start).
- **Two flights: Fire waits in the notch while Air comes back to fly alone.** The thermal lies
  behind the lava ford, which Air crosses only on Fire's head. Run and jump, she dies on its
  third tile.
- **Air jumps for the turbine from Fire's head, without the breeze.** It hangs 11 tiles above the
  lava and her jump from his head reaches 4.7.
- **Fire never lights the door torch.** The door wants both the turbine and the torch (`required: 2`),
  so it stays shut.
- **Hover station.** Without the thermal's clock, Air could glide back into the thermal and wait there
  while Fire dropped, which would remove all time pressure. So the thermal runs on a timed button at
  its foot, four seconds from the press, about the climb plus a little. The shaft's right side is open, so there is
  no wall top to rest on.
- **Landing anywhere else.** Past the thermal every surface Air could reach in flight is lava (the
  notch, the tunnel floor) or the shut door. The niche floor sits behind the door, and the gale and
  the breeze stay off until the far turbine and torch.
- `check` lists no gate a body can hold, and no barrier jumpable from the floor.

## Kinship with the campaign

Nearest is **Crosswind** (`l14_crosswind`): Air carries a passenger over liquids. There the
passenger rides to a shore. Here the flight cannot end on a shore: the passenger has to get off
first and become the landing, so the two roles swap inside one glide. **Mudworks** (swap favours
three times) shares the turning-over of roles, which here happens five times and once in mid-air.
**Hod Carrier** and **Thermals** use Air's glide and a thermal, but nothing in them lands on a
partner.

## Length

21.2 s, under the 30 s mark. Three further phases were tried and dropped:

- **A second flight home:** a thermal in the far room and a glide back over the rock mass into the
  niche. That is the first half of the core again with no catch, so a repeat, not a phase.
- **A split crossing in the far room:** Air glides over a sludge strip from Fire's head while he wades
  a one-tile lava crawl underneath. It keeps the players in separate corridors with nothing to
  decide, which is the bookkeeping the review rejects.
- **A reverse seam (lava into mist):** Fire would have to hop onto Air standing in her mist. With a
  one-tile notch, a near miss puts him beside her in the mist, so it is a lethal precision move.

What was kept instead are real steps of the same idea: the breeze torch, the far turbine, the
guided descent onto Fire who must step out of the breeze, and the door's second key in the gale.

## Motor budget (measured)

- **The handover** (the only timed window). Fire may step off at any moment in the **136 ticks
  (2.3 s)** after the stack leaves the thermal, provided Air brakes beside the notch. If she brakes
  2.5 tiles back over the middle of the hole, it is 75 ticks (1.3 s); the second hint tells her
  where to wait. Before the window opens he cannot reach the notch at all.
- **The thermal's clock:** 240 ticks from the press, against a climb of about 139, so roughly
  100 ticks (1.7 s) of slack. Running out costs a drop back onto the mist at its foot.
- **Precision moments: one,** the handover (Fire's drop onto a notch the overhang guides him into,
  Air's landing the overhang guides onto him). The seam hop and the descent in the far room use
  the same guidance with a safe floor under every miss.

## Review checklist

1. **A campaign level's idea?** No. Crosswind ferries a passenger to a shore; nothing in the campaign
   lands the glider on the passenger she dropped.
2. **One barrier per element?** No element barriers at all. The lava and mist fords are
   carry-the-other legs.
3. **Order forced?** The stack's order at each leg is forced by the floor. The flight must be single:
   the thermal is behind the ford, and its clock stops it being a waiting room. Far room: no breeze
   without the torch, no gale or door key without the turbine, and the door wants its torch as well.
4. **A rule nobody can see?** The rule is a sign over the hole ("Lava is Fire's floor. Air's is
   Fire."), and the seam teaches the notch-and-lip catch on the ground before the flight asks for it.
5. **A quirk as the whole level?** No: liquids and glides behave as in the campaign. The puzzle is
   when to give up the ride.
6. **Interchangeable roles?** No. Swap them and nothing works: only Air glides and rides the
   thermal, only Fire stands in lava.
7. **Bookkeeping?** Two torches, one turbine and the thermal's clock, each in the hands of the
   element that needs the result, on one route.
8. **Padding?** No walking stretch longer than the four-tile tunnel. The far room is three steps of
   the same idea.
9. **A demanding ending with no retry?** The demanding beat is in the middle, and every miss leads
   back round. The ending is guided.
10. **A gem each?** Air's over the seam notch (a hop from Fire's head), Fire's over the far-room lava
    (a jump while she rides the breeze).
11. **A campaign name?** No campaign level is called Handover. The 3-player Clock Handover differs.
12. **Gate held with a head?** The only door wants two keys and opens upward over a gale. `check`
    lists no holdable gate.
13. **A rider where only the carrier should go?** Air on Fire's head can't fly the hole, can't ride the
    tunnel to anything but the far room, and in the far room is lifted off by the breeze.
14. **A plate on a one-way ledge?** There are no plates.
15. **Too long or abstract?** 21 s, made only of liquids, glides and winds.
16. **Nothing but the solution?** The plausible wrong plans are riding as far as possible before
    stepping off, Air waiting over the middle of the hole, Fire standing in the breeze, and Air
    flying the thermal alone. Each fails visibly and costs one trip round.

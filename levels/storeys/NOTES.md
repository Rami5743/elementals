# Storeys: notes

**Introduces:** a lift that sets a stack of players down one storey per body, and a low door that
is only for whoever carries the other two.

Fire, Water, Earth. Motor challenge off: nothing is timed, every jump is a plain hop onto a head or
a two-tile ledge, and every mistake costs a ride, never the level.

## The layout

- **The hall** (bottom, rows 14-17). The lift stands in a one-wide shaft at x=20; its lever is in
  the shaft at the foot, so whoever stands on the platform at the bottom can pull it, and anybody in
  the hall can call the lift back down. Fire and Water start west of the lift. Earth starts east of
  it, behind the hall gate.
- **The lift** has no floors. Switched on, it climbs until the head of whoever is on top meets the
  roof, and waits there for as long as that load stays (measured: the top head flush with the roof,
  each body under it 30 px lower). A sign says so.
- **The top tunnel** (west of the shaft, under the roof): whoever is on top of the stack, or second
  from the top, can walk out here. A firewall in it hides the lever that opens the hall gate. A
  grating in its floor drops back to the hall. At its far end the tunnel breaks off over a pit four
  tiles wide, and the loft with Fire's and Water's doors is on the other side. The bridge over the
  pit (a wide door) is out only while Earth stands on his plate.
- **The low door** (east of the shaft, two bodies under the roof). Two plates hang in the shaft:
  one under the roof, one two bodies below it. The door opens only while both are pressed, so only
  while a stack three high is parked, and only the foot of that stack is at its height. Behind it is
  Earth's room: a torch (it opens the door to Earth's stairs), Earth's heavy plate (it lays the
  bridge), a grating back down to the hall, and the stair door. Earth's own door is at the top of
  his stairs.

## The intended solution

1. **Water rides up alone.** She pulls the lever from the platform and arrives at the top, as every
   lone rider does. She walks out into the top tunnel, puts out the firewall and pulls the lever
   behind it: the hall gate opens for Earth.
2. **Water comes back down** the grating. Nobody can get off at the low door without two people on
   their head, so she is needed downstairs. (Her gem is over the hall on her way back.)
3. **Fire calls the lift down** and stands on the platform. Earth comes through the gate and climbs
   onto Fire's head, Water onto Earth's. Fire pulls the lever.
4. **Fire is set down at the low door.** He walks out from under the other two, lights the torch
   (Earth's stairs open), and drops down the grating in Earth's room. Earth and Water fall onto the
   platform and ride up to the roof, where they wait: nobody gets off.
5. **Fire calls the lift back** (his gem is over the gateway) and climbs on top of Water, who is
   still on Earth's head. Earth, now the one carrying two, pulls the lever.
6. **Earth is set down at the low door** and steps onto his heavy plate: the bridge comes out over
   the pit. Water and Fire ride on up to the roof and walk out into the top tunnel.
7. **Fire and Water cross** the bridge to their doors. Earth steps off his plate (the bridge pulls
   in behind them) and climbs his stairs to his door.

Solution: 29.3 s (1759 ticks), par 60 s, three gems.

## Why each player is needed

- **Water** is the only one who can put out the firewall in front of the gate lever, so she makes
  the first trip, and she is one of the two bodies on top of each stack.
- **Fire** is the only one who can light the torch that opens Earth's stairs, and the torch is in
  the low room, so Fire has to be the foot of a stack three high once.
- **Earth** is the only one heavy enough for the plate that lays the bridge, and that plate is in
  the low room too, so Earth has to be the foot of a stack three high as well.
- Three bodies are needed for every trip to the low door, so nobody can sit one out.

## The insight

**The lift sets down only the one underneath.** A rider alone, or a pair, is always carried to the
top. The low room needs a carrier of two, and two different people need the low room. Each trip
there costs everybody a ride, and whoever goes in has to get out again by the grating and call the
lift back for the next one. Earth's job (holding his plate) keeps him there, so he must be the
second visitor. **Fire goes first, carrying Earth and Water, even though the room is Earth's.**

The twist is that order: the room behind the low door is obviously Earth's (his plate, his stairs),
and the obvious first move is to carry him there. Before that, Water's first trip ends with a step
backwards: she has opened the gate from upstairs and has to come down again to be weight.

## Likely failures and how players recover

All of these are scripted in `recovery.mjs` and win with nobody dead.

- **Earth rides up alone** (or on top of a stack): he arrives at the top, walks out into the top
  tunnel, finds nothing he can use there, and drops down the grating. One ride lost.
- **Water stays upstairs after opening the gate.** Earth with only Fire on his head stops one body
  too high, and the low door stays shut. Water comes down and calls the lift; they climb off and
  stack again.
- **Earth goes to his room first** (the plausible wrong plan). Fire can then never be carried to
  the torch. Earth drops down the grating in his room, Fire and Water drop down from the top tunnel,
  and they do it the right way round: a whole extra ride, nothing lost.
- **Earth steps off his plate before Water is across.** The bridge pulls in in front of her; he
  steps back on and it comes out again.
- **Somebody falls into the pit** in the top tunnel (only possible while the bridge is in): they
  land in the hall and ride up again.
- **Fire walks into Earth's room behind Earth** is impossible (below), so it cannot strand him; and
  anybody who does end up in Earth's room has the grating.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports why it fails:

- **Fire follows Earth through the low door** (one ride for torch and plate). The door rests on
  Earth's head as he walks out, but the moment he is out from under the others they drop onto the
  platform, and the lift, no longer held by a head at the roof, carries them straight up: Fire is a
  body above the doorway before he can step in (fails: "fire could not follow Earth through the low
  door (at 20.7, 5.88)").
- **Earth follows Fire through the low door** on the first ride: the same, the other way round.
- **Two high:** Earth with only Fire on his head parks a storey too high, and the lower plate is not
  pressed.
- **Earth alone, leaning on the low door as the lift goes past it:** nobody's head is at the roof
  while he passes, so the door is shut.
- **Jumping the pit** in the top tunnel: four tiles under a two-tile roof; Fire falls in.

The `?` notes from `check`, answered:

- *Door "low" can be held open:* it can rest on the head of the one walking out, but nobody can
  follow (the first two shortcuts above).
- *Door "stairs" can be held open:* the torch keeps it open for good once lit, so holding it skips
  nothing.
- The hall gate is on a lever and stays open; the bridge is a wide door and cannot be held by a
  body (whoever is on it when it pulls in falls into the pit, harmlessly).

A gate trick that is **not** in the level any more: a first draft gated the top tunnel as well
(open only while a body was at the second storey), so the rider on top could never get off and a
crate would have to stand in for the last one. Someone standing in that doorway, half over the
shaft, pressed the second-storey plate themselves and held the door for lone riders, so the gate
was removed rather than patched.

## Length

29.3 s, under the 30 s mark. The level was designed for more, and two further phases were tried:

- **The crate as the last rider's stand-in** (the gated top tunnel above): it would have added a
  third ride, but the doorway trick made the crate unnecessary, so that phase was not real puzzle.
- **Earth's long way home** over a passage across the whole map to a door beside the others' was
  eight seconds of walking, and was cut.

What is left is four phases that are all puzzle: Water's trip and return, Fire's ride, Earth's
ride, the bridge and the stairs.

## Kinship with the campaign

The nearest campaign level is **Totem** (`l89_totem`, also Fire + Water + Earth), where each gate
wants a tower of all three of you, built in the right order, because the tower presses a column of
plates and its foot has to stand in its own liquid. Storeys shares the act of stacking three high in
a chosen order, and nothing else: here the tower is a vehicle, not a key. The lift decides where the
tower stops from its height, only the foot of a three-high tower gets off at the low door, and the
order of the two rides is forced by who can come back down afterwards, not by which plate each
storey presses. The nearest by mechanism is the two-player **Clearance** in this repo (a lift parks
where its load meets the roof, read by plates in the shaft), which uses a crate and hatches and has
no door that only a carrier can use.

## Review checklist (answered)

1. Campaign action: see the kinship section; the stacking is shared with Totem, the reasoning is not.
2. One element barrier (the firewall). The torch and the heavy plate are keys, not barriers.
3. Order: Fire before Earth costs a whole ride if reversed; Water's return is forced (two high fails,
   scripted). Nobody can ride beside anyone (the shaft is one wide); nobody can follow through the
   low door (scripted); there are no objects to stand in for.
4. Visible rules: the sign states the lift rule; the two plates in the shaft are visible; the
   second hint names the low door's rule.
5. Not a quirk plus a walk: the quirk (parking by load height) only sets up the ride order.
6. Roles: Water's firewall, Fire's torch, Earth's heavy plate; no two can swap.
7. No wiring diagram: three switches, each next to what it serves or behind one door.
8. Little walking; most of the time is rides and stacking.
9. The ending (bridge, stairs) can be redone at will.
10. One gem each, each a small jump off the path (placed with `tools/gem-spots.mjs`).
11. The name is not a campaign name.
12. Gates held with a head: answered above.
13. Riders on a carrier are scraped off by the lintel of the low door; they cannot ride in.
14. No plate on a one-way tile.
15. 29 s, concrete mechanisms.
16. Wrong plans exist and are tempting (Earth first, Water staying up).

# Signal Box

**Introduces:** a points switch whose signalman is also the only ladder. Water's freeze pad throws
two crossings at once (one pool freezes while it is pressed, the other while it is not), and it hangs
a body above the middle of Air's mist, so it is pressed only while Water rides on Air. Beyond the
crossing it opens, Fire's torch hangs a body above the middle of Water's pond: only she can lift him
to it. So she has to walk out of the box with Fire still across, and go back into it to bring him
home.

## The map

- **The hub** (x15–29, rows 12–15): the four start here. Two signs say what the pad and the stall do.
- **The signal box**, under the hub floor (x16–24, rows 17–18). Its floor is mist (x18–22) between two
  rock ledges, and its only openings are two gratings over the rock at x17 and x23. **The seat** is a
  body above the middle of the mist (20,17), where both of the box's keys hang: Water's **freeze pad**
  and Earth's **scale** (a heavy plate). Only Air can stand in the mist, a rider on her head fits
  under the roof, and nobody can climb out of the box except by jumping off Air's head under a
  grating.
- **The west crossing** (x10–14): a one-tile tunnel over a pool that is ice **while the pad is
  pressed** (and for two seconds after).
- **The west yard** (x1–9): a pond five wide under a roof two tiles high, with **Fire's torch** a body
  above its middle (x5). Only Water can stand in the pond.
- **The east crossing** (x30–34): a one-tile tunnel over a pool that is ice **while the pad is not
  pressed** (and for two seconds after it is).
- **The east yard** (x35–38): a one-tile tunnel holding the **stone**, then the **stall** door, then the
  heavy plate that opens the exit **hatch**. The stall opens only for the torch and the scale together,
  and then stays open.
- **The exit cellar** under the hatch (x26–29).

## The intended solution

1. **Air** fetches her gem from the east tunnel (the east crossing is ice: nobody is on the pad yet),
   drops through the west grating into the box and waits on the rock.
2. **Water** drops through the same grating onto Air's head. Air wades to the seat: the pad is
   pressed. **The west crossing freezes**, and two seconds later the east one thaws.
3. **Fire** crosses west to the pond's bank.
4. Air carries Water back under the grating and Water jumps out. The box is empty: **the west
   crossing thaws behind Fire, and the east crossing freezes.**
5. **Water** swims west through her own water. Fire climbs onto her head on the bank; she wades across
   the pond, under the torch (**lit**) and on to the far bank (both their gems), and back. Fire steps
   off onto the bank. He is cut off.
6. Meanwhile **Earth** drops through the east grating onto Air (who has crossed the mist to wait for
   him there). Air carries him to the seat and on to his gem; the torch is lit, so with the scale
   pressed **the stall latches open**. He jumps out at the east grating.
7. Earth crosses the east ice (it holds: the box has no signalman in it), pushes the stone through the
   stall onto the plate (**the hatch opens**) and drops into the cellar.
8. **Water** swims home, drops onto Air under the west grating, and Air carries her to the seat again.
   **The west crossing freezes; Fire comes home.**
9. Water and Air climb out and everyone drops through the hatch to their doors.

Recorded: 24.9 s, 4/4 gems, par 50 s.

## Why each player is needed

- **Air** keeps the box. Only Air stands in the mist, both keys hang over it, and she is the only way
  out of the box for anyone else.
- **Water** is the signalman (only she works a freeze pad) and the only ladder to the torch (only she
  stands in the pond). Those two jobs are on opposite sides of the crossing she controls.
- **Fire** lights the torch, from Water's head.
- **Earth** presses the scale, from Air's head (it is a heavy plate, and nothing else heavy can get into
  the box), and is the only one who moves the stone.

No role can be swapped: the mist, the pond, the pad, the torch, the scale and the stone each answer to
one element.

## The insight

**The signalman has to leave the box while the player she let across is still out there.** The obvious
picture of a points switch is that someone minds it while the others travel. Here the one minding it
is also the one needed at the far end, so the crossing she was holding thaws behind Fire, and he is
stranded until she goes back. The second half falls out of the same fact: the seat in the box carries
two keys, so Air can lift only one signalman at a time, and Earth's key, like Earth's road to the
stone, works exactly while Water is away.

## Against the bar (`references/difficulty.md`)

- **Size:** 24.9 s recorded, every phase a step of the puzzle (no corridor walking beyond the yards).
- **Dependent steps (≥ 8):** Air into the box → Water onto Air → points thrown → Fire across → Water out
  (Fire stranded, east open) → Water carries Fire, torch → Earth onto Air, scale (after the torch) →
  Earth east, stone, hatch → Water back onto Air → Fire home → out. Swapping any adjacent pair either
  does nothing or strands someone.
- **Map states:** start (east ice, nothing open) → points thrown (west ice) → box empty (east ice, Fire
  stranded) → stall latched → hatch open → points thrown again (Fire home).
- **Two mechanisms interacting:** the points switch decides which crossing is ice, and the box's one
  seat decides who can work a key; using the seat for one signalman is what throws or unthrows the
  points for the other.
- **Interlock:** Water climbing off Air strands Fire west; Water climbing back on can strand anyone east.
- **Counter-intuitive:** the signalman walks out of the signal box with a player still across; Earth's
  stone is east, but his key is in the box and only works after Fire's torch.
- **One resource, several claims:** Water (points vs. ladder) and the seat (Water's pad vs. Earth's
  scale).
- **Wrong plans:** see below; each fails for a stateable reason and costs time, never the level.
- **Order forced, not readable off the map:** nothing on the map says the torch must come before the
  scale, or that the box has to be empty for Earth.
- **One sentence afterwards:** "Water had to leave the box to be Fire's ladder, and go back in to
  bring him home."

## Likely failures and how players recover

`node levels/signal_box/recovery.mjs` plays four of these and wins each one with nobody dead.

- **Earth goes east first** (his stone is there). The stall is shut, and if Water holds the points
  for more than two seconds the east ice thaws behind him. He waits for the box to be empty again,
  comes home, rides Air to the seat after the torch, and goes back. *(Recovery case 1.)*
- **Earth works the scale before the torch.** The stall opens only for both keys at once; nothing
  happens. He comes back once the torch is lit and rides Air to the seat again; the stall latches.
  *(Case 2; also a shortcut script, below.)*
- **Water climbs off Air before Fire has crossed.** The west ice thaws in front of him. She drops back
  onto Air and Air carries her to the seat again. *(Case 3.)*
- **Air leaves the box early**, and Water, coming back, drops through the grating with nobody under
  it. She lands on the rock (no grating is over the mist), steps aside under the roof, Air drops back
  in beside her, and she climbs on. *(Case 4.)*
- **Water climbs back into the box while Earth is still east.** Not even a mistake: Fire comes home on
  that throw, she climbs out again, and the east ice holds for Earth.
- **Fire waits on the pond's bank for the torch to come to him / tries from the bank.** The torch is
  two tiles out over water under a roof two tiles high; only Water's head reaches it.
- **Anyone on a pool when the points are thrown** has two seconds (120 ticks) of ice left: walking on
  takes them off it. Standing still on the ice for two seconds after the signalman moves is the one
  way to drown, and both pools sit in plain sight under one-tile roofs.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`; `check` reports that each fails, and why.

- **Fire leaps for the torch from the bank** → dies in the pond (`fire died`, x6.5). The torch hangs two
  tiles out under a two-tile roof.
- **Water works the pad by hopping at it from the rock, without Air** → dies in the mist. The seat is
  three tiles from either rock ledge, and no grating is over the mist.
- **Nobody goes back into the box; Fire walks home after the torch** → dies on the thawed west pool.
  The grace is two seconds; the pond trip takes far longer.
- **Fire rides Water through the west crossing** → the one-tile roof scrapes him off into the pool.
- **Earth goes straight for the hatch's plate** → the stone, in a one-tile tunnel, is in his way for
  good; he can only ever be on its near side, so only the stone can hold that plate.
- **Earth works the scale before the torch** → the stall never opens (`timed out waiting for the stone
  onto the plate`): its two keys must be on together.

Other holes considered:

- **Holding a gate with a head.** `check` reports no held-gate notes: the stall latches, and the
  hatch is a floor.
- **A second rider in the box.** A stack of three does not fit under the box's roof, so Air lifts one
  rider at a time; the pad answers only to Water and the scale only to something heavy.
- **Earth pressing the scale another way.** The stone can never reach the box. Earth cannot hop at the
  seat from a ledge: it is three tiles out, and he cannot leave the box without Air anyway.
- **Using the two-second grace to skip the second throw.** The grace covers a three-tile pool, not a
  trip to the pond and back.

## Novelty

`node tools/novelty.mjs signal_box`: **PASS (invented)**: `signalman-is-the-only-ladder` (coined
here and added to `tools/ideas.mjs`). The other ideas, `pad-is-a-points-switch` and
`key-hangs-over-the-other-lake`, had not been used at four players; `twist-stranding` marks the
interlock.

## Review checklist (`references/review-checklist.md`)

1. *Campaign action?* No. See kinship below; nothing in the campaign makes the switch-minder the
   far-side ladder.
2. *One barrier per element?* There is no element barrier at all (no ice block, fire wall, cracked
   floor or turbine).
3. *Order forced?* Yes. The stone cannot stand in for anybody, nobody rides beside a rider in the
   box, and the scale pressed early does nothing.
4. *Invisible rule?* The pools change in plain sight as Water gets on and off; the stall's two keys
   and the pad's two pools are stated on the two hub signs.
5. *A physics quirk as the level?* No.
6. *Interchangeable roles?* No: every key and every liquid belongs to one element.
7. *Bookkeeping?* One switch with a physical meaning (which crossing is ice) and one seat.
8. *Padding?* Every trip is a step; the yards are as short as the keys allow.
9. *Demanding ending?* No: the end is a walk into the cellar.
10. *A gem for each?* Yes. Fire's and Water's are past the torch, at the pond's far end; Earth's is
   past the seat; Air's is beyond the east crossing, reachable only while nobody is on the pad.
11. *Campaign name?* No ("Signal Box").
12. *Gate held with a head?* None possible (no ? notes).
13. *Rider goes where only the carrier should?* Fire can ride Water to the far bank, and Earth can
   ride Air along the mist. Neither place gives them anything but their gems.
14. *Plate on a one-way ledge?* No: the hatch's plate stands on rock, and the pad and scale hang
   in the box.
15. *Too long or abstract?* 25 s, one physical idea.
16. *Nothing to do but the solution?* Earth going east first, and the scale before the torch, are
   the natural first ideas, and both fail visibly.

## Kinship with the campaign

- **Elementarium** and **Hot & Cold**: carrying a friend through your own liquid to a key, or wading to
  a lever that opens someone else's door. Here the carrier is also the one holding the crossing open,
  so carrying strands the passenger: that is the level, and neither campaign level has it.
- **Ferryman**: a crossing that exists only while switches are held. There the switches are posts;
  here the switch is a person, and the same person is wanted on the far side.

## Weak spots, honestly

- The east crossing matters less than the west: in the recorded solution it is simply ice whenever
  Earth needs it, because Earth's errands and Water's absence coincide. Its role is to make Earth's
  road depend on the box being empty, which is what forbids doing Earth's part while Water holds the
  points.
- At 25 s the level is under the 30 s aim; I did not lengthen it with a phase that would only repeat
  the carry.

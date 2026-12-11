# Hard Hat

**Introduces:** a lift that comes down only for weight on shoulders, and lands on whoever called it.
With two players that leaves one way for the heavy one to ride: the light one has to *wear* the
stone.

Fire + Earth. Motor challenge off: no timed windows, no jump wider than a tile, and nothing in the
level can kill. Solve 25.6 s, par 55 s.

## The machine

- **The top hall** (rows 5-8). Both players start here. In its floor at x20 is the **lift**, one
  tile wide, docked flush. At the east end a **gate** (x30, four tiles, floor to roof) shuts off
  Fire's exit. Only the **scale** opens it.
- **The shaft** (x20) runs from the lift down to a one-way **grating** at row 19. The **call
  plate** (heavy) hangs in the shaft at row 17, one body above the grating. Nothing standing on
  the grating reaches it; something heavy standing one body up does: Earth on the stone, the
  stone on somebody's head, Earth on Fire's shoulders. The lift goes down while the plate is held
  and back up when it is let go. It never crushes, so it settles on the caller's head, at y 532.
  That is always the same height, because every call is two bodies tall.
- **The foot of the shaft.** The **stone** starts on the grating under the shaft. Beside it, at
  x19, is a two-tile-high cell over a second grating. From there Earth can hop onto the stone; the
  low roof keeps anyone from climbing onto anything taller.
- **The tunnel** (row 20) runs from the bottom of the stairwell under both gratings, with a pocket
  at its east end. From it you jump up through a grating into the foot, and press Down to drop back.
  A stone lying on a grating is lifted onto the head of whoever jumps up under it.
- **The stairwell** (x8-11), one-way ledges every two tiles, joins the top hall to the tunnel.
- **Two niches** open off the shaft at the lift's stop, their floors one and a half tiles above the
  lift. The **west niche** holds the **torch**. The **east niche** holds a door that latches open
  when the torch is lit, then the **scale** (heavy) and Earth's exit.

## The intended solution

1. **Fire boards the lift.** **Earth goes down** the stairwell, along the tunnel and up through the
   grating into the foot, and **hops onto the stone**. Weight on shoulders: the lift comes down
   with Fire and settles on Earth's head.
2. **Fire jumps up into the west niche and lights the torch.** The east niche's door opens for
   good.
3. **Earth gets off the stone** and drops into the tunnel. The lift goes back up, empty. Fire waits
   in the niche, then steps out into the empty shaft and falls to the foot.
4. **They change places.** Fire drops through the grating into the tunnel (his gem is at its far
   end). Earth climbs the stairs and **boards the lift**.
5. **Fire jumps up under the stone.** It lands on his head, and Fire wearing the stone is weight
   on shoulders. The lift comes down with Earth and settles on the stone.
6. **Earth jumps up into the east niche**, through the open door, takes his gem (a hop past the
   scale) and stands on the **scale**. The gate opens.
7. **Fire walks out from under the stone.** The foot's low roof knocks it off his head. He drops
   into the tunnel, climbs the stairs, crosses the top hall and goes through the gate home. The
   lift goes back up without anybody; Earth is already where he needs to be.
8. **Earth steps off the scale into his door.**

## Why each player is needed

- **Earth** is the only heavy body, so he is half of every call Fire can ride on, and the only one
  the scale answers to. He reaches the scale only by riding the lift.
- **Fire** is the only one who can light the torch, and he reaches it only by riding the lift.
  At the end he has to be the caller, because nobody else is left at the bottom.
- `check` confirms the level can't be finished while either one waits at their exit.

## The insight

Whoever calls the lift is underneath it, so the caller never rides. Earth calling for Fire is the
obvious move: he stands on the stone. Calling for Earth looks impossible. Fire on the stone is
light, and Earth on Fire's shoulders brings the lift down on Earth's own head. The answer is to put
the stone at shoulder height without Earth: Fire jumps up under it from the tunnel and wears it.
The light player calls the lift for the heavy one, and the stone that was Earth's step becomes
Fire's hat.

## The design, against `difficulty.md`

- **Steps that depend on each other, across three states:** torch unlit → lit (the east door
  open) → the stone on Fire's head → the gate open. Each ride needs the opposite caller, so each
  step waits on the last.
- **Two mechanisms whose interaction is the puzzle:** the call plate decides who can ride; the
  torch decides which ride has to come first.
- **Interlock:** the caller is pinned under the lift. Earth leaving the stone sends the lift up.
  Fire leaving his call sends it up, and that is only safe once Earth is off it.
- **Counter-intuitive step:** the heavy player rides and the light one calls. Nothing heavy is at
  the bottom, only a stone worn as a hat.
- **One resource, two claims:** the stone is Earth's step in the first call and Fire's hat in the
  second.
- **Two plausible wrong plans:** Earth rides first with Fire standing on the stone (Fire is
  light: nothing comes). Earth climbs on Fire's shoulders (the lift comes down on Earth, and nobody
  is on it).
- **Order not on the map:** nothing says which ride comes first, or that the stone can be worn.

## Likely failures and how players recover

`recovery.mjs` plays each of these mistakes, hands over to the solution's own steps and still wins.
Nothing in the level can kill anyone, and the stone can never leave the foot of the shaft (see
below), so no mistake costs a restart.

- **Earth gets off the stone too soon** and Fire goes back up with the torch unlit. Earth climbs
  back on the stone and calls again.
- **Fire stands on the stone to call the lift for Earth.** Nothing happens: he is light. He drops
  into the tunnel and jumps up under the stone instead.
- **Fire walks out from under the stone while Earth is still on the lift.** The low roof takes the
  stone off, and the lift carries Earth back up. Fire picks the stone up again from the tunnel,
  whichever grating it fell on, and walks it back under the shaft.
- **Earth goes home before Fire is through the gate.** The gate shuts in Fire's face. Earth steps
  back onto the scale.
- **Fire rides back up after lighting the torch** instead of waiting in the niche. He waits in the
  top hall while Earth comes up the stairs, then goes down himself.
- **Anyone left in a niche** steps out into the empty shaft once the lift has gone up, and falls
  to the foot. The torch and its door stay as they are.
- **The stone on the wrong grating (x19).** It calls nothing there. Wear it from the tunnel and
  walk it one tile east, or wear it and drop through the grating under the shaft, which leaves it
  there.

## Shortcuts that were closed

Each is a script in `solution.mjs` that `check` runs and must see fail:

- **Fire jumps from the stone into the torch niche** (*Fire jumps from the stone into the torch
  niche*). On the stone he is light, so nothing calls the lift, and his jump tops out 12 px under
  the niche floor.
- **Earth jumps from the stone into the scale niche** (*Earth jumps from the stone into the scale
  niche*). He tops out 22 px short. Only from the lift, 46 px higher, does he reach it.
- **A tower instead of the ride** (*Earth climbs onto the stone on Fire's head*). The foot beside
  the shaft is two tiles high, so nobody standing there can get on top of anything taller than the
  bare stone. The tunnel is one tile high, and the lift covers the shaft above.
- **Earth rides first** (*Fire stands on the stone so Earth can ride first*). A light player on the
  stone calls nothing.
- **The stone sent somewhere it can't come back from.** In the first layout a crawl ran from the
  stairwell to the foot, and Earth could push the stone along it into the stairwell's corner for
  good. Now the only way in is through the gratings, and a stone can't fall through a grating, so
  it never leaves x19-20. There it can always be worn and moved.
- **The gate held with a head** (`check`'s ? note). Only the scale opens the gate, and only Earth
  can hold the scale. Fire holding the gate after Earth steps off changes nothing: Earth's door is
  in the niche, not behind the gate.
- **`check` warns that Fire can jump over the east niche's door.** That warning is a false positive.
  Its column is rock for four rows straight above the door (rows 9-12), and the open space higher up
  is the top hall, which you can't get to from the niche.
- **Fire in the east niche.** Fire can step over the one-tile shaft from the west niche into the
  east niche while the lift is down. That skips nothing: the scale wants something heavy.

## Review checklist

1. **A campaign level's action?** No; see the kinship section. Wearing a stone to summon a lift
   for somebody else is new.
2. **One barrier per element?** None. The torch is Fire's errand, but it sits where only a
   ride reaches, so it is part of the machine.
3. **Order forced?**
   - Nothing light calls the lift, and nothing but the stone and Earth is heavy.
   - The lift is one tile wide, so nobody rides beside a passenger.
   - The scale's door stays shut until the torch is lit, so Fire's ride comes first.
4. **Invisible rule?** The sign says the lift comes down for weight on shoulders. The first
   call (Earth on the stone) shows the rest: the lift lands on the caller. Picking up a stone from
   a grating is a campaign rule (crate hats).
5. **A quirk plus a walk?** No: two calls with opposite callers, and the second needs the hat.
6. **Interchangeable roles?** No: Earth is the weight and the scale, Fire the torch, and the
   light partner who has to borrow weight.
7. **Bookkeeping?** One lift, one torch, one scale.
8. **Padding?** The stairs are walked once each way, for the swap the puzzle asks for.
9. **A demanding ending with no retry?** The ending is a walk through an open gate.
10. **A gem each?** Yes:
    - Fire's is at the far end of the tunnel, a few steps past the stone.
    - Earth's is under the east niche's roof, a hop past the scale.
11. **A campaign level's name?** No; checked by `tools/audit.mjs`.
12. **A gate held with a head?** Answered above: it skips nothing.
13. **A rider where only the carrier should go?** A rider on the lift is the intent. A rider on
    a caller is blocked by the low roof at the foot.
14. **A plate on a one-way ledge?** No: the call plate hangs in the shaft, the scale sits on rock.
15. **Too long or abstract?** 26 s; a lift, a stone, a torch.
16. **A wrong idea first?** Yes: Fire on the stone, and Earth on Fire's shoulders.

## Kinship with the campaign

- **Jack** (two players) is the nearest: lifts never crush, so a crate slid under a sinking
  bridge holds it up. Here the thing under the lift is also what summons it, and the question is
  who can be under it.
- **Dumbwaiter** (two players) also uses a lift and a boulder. There the lift carries the stone,
  and a ledge strips it off. Here the stone never rides. It is the call, first under Earth's feet,
  then on Fire's head.
- In this repo, **Caryatid** (three players) built the same lift. With three, a spare player
  carries the stone and the riders are interchangeable. With two, the caller is always the one
  who isn't riding, so the two calls have opposite callers. The whole level is the second call:
  the light player has to call for the heavy one.

## What I tried to invent first

I looked for a behaviour with no idea built on it yet. A belt reversed by a plate under its own
cargo parks the crate at the plate's edge, but the plate flickers every tick, which nobody could
read. A freeze pad wired to two pools, one inverted, swaps which lake is ice; that is
`freeze-invert`. Doormat gates made unholdable by wide hatches in one-tile crawls turned into a
wiring diagram. None of these made a level, so this one takes an idea no 2-player level had used
(`lift-lands-on-its-caller`, PASS new here). The 2-player form adds the constraint that makes it a
puzzle: the stone can never ride the lift, and the caller can never ride, so the stone is the only
thing that lets Earth be a passenger.

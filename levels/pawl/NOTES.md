# Pawl

**Introduces:** a seesaw that keeps its tip with nobody on the other pan, because the raised pan
rests on somebody's head.

```
    0         1         2         3
    0123456789012345678901234567890123456789
 9  ###....................##D##############      D  the tall gate (rows 9-14): opens only while
10  ###....................##D##############         someone stands on the raised pan (plate p
11  ###......................D#*..........##         at x 23-24, row 14, a body's height up)
12  ###......................D#.......l...##      D  the inner door (x 26): Earth's plate (x 4)
13  ###.........*............DDX#WWWW#######         or Water's lever (x 34)
14  ###........*...........ppDDX...l########      l  Fire's lever (x 31): Earth's door (x 2)
15  #XD..X...................=##LLL=.......#      =  x 21-22: grating under pan A;
16  #XD.pX.@.@.............................#         x 25: the doorway's floor over Fire's lip;
17  #####################==..L.............#         x 31: Fire's way back out
18  #######################LL#LLLLL#....@..#      L  x 25 row 17: Fire's lip, the pawl's spot
```

The scale: pan A at x 21-22, pan B at x 23-24. Each pan travels 40 px: up at y 502, level 522,
down 542, never below the lava's surface (544), so nobody riding it can touch any lava. With B up,
its underside is exactly one body (30 px) above Fire's lip at x 25.

## The intended solution

1. **Water** jumps from the hall floor over pan A onto pan B. B sinks, A rises.
2. **Earth** jumps onto pan A. Two against one: A goes down, B goes up with Water on it. Water now
   touches the rider's plate at the top of B's travel, and the tall gate opens on it.
3. **Fire** walks his lava corridor, hops up onto his lip and leans in under the raised pan B.
4. **Earth** steps off pan A. Nothing moves: the pan is resting on Fire's head. Earth walks the
   length of the hall to the heavy plate (x 4), and the inner door opens.
5. **Water** hops from the pan into the doorway, through the inner door, up into the upper gallery,
   over her water strip, and pulls the lever (x 34). The lever now does the plate's job for the
   inner door. She is shut in: the gate opens only while someone stands on the raised pan.
6. **Fire** comes out from under the pan; with nobody on either pan, it levels. He hops onto pan B.
7. **Earth** leaves the plate, comes back and jumps onto pan A: B goes up with Fire. The gate opens
   on Fire, the inner door is held by Water's lever, and no pawl is needed this time.
8. The swap: **Water** hops down out of the doorway onto pan B beside Fire; **Fire** jumps over her
   into the doorway, along his lava crawl, and pulls his lever (x 31): Earth's door opens.
9. **Earth** steps off pan A, the pan comes down with Water, she climbs over pan A into the hall,
   and all three go home: Fire on the landing inside the gallery, Water and Earth in the hall.

Solved in 20.6 s (par 45 s).

## Why each player is needed

- **Earth** is the only weight that lifts anybody: Fire and Water weigh the same, and a seesaw with
  equal pans goes to level. He is also the only body heavy enough for the plate. The door wants the
  plate and a rider on the raised pan at the same moment, so Earth is needed in two places at once.
- **Fire** is the only one who can stand under the raised pan: the one spot exactly a body below it
  is a lava lip. He is the pawl in the first ride and the rider in the second, and only he can walk
  the lava crawl to the lever that opens Earth's door.
- **Water** is the only one who can cross the water strip in the upper gallery to the lever that
  stands in for Earth's plate, which is what lets Fire ride with no pawl under him.

`check` confirms that the level cannot be finished while any one of them waits in their door.

## The insight

A seesaw holds a tip only while it is weighted, *unless something stops the pan coming down*. A pan
never crushes, so a head under the raised pan is a pawl: the plank keeps its tip with nothing on the
other side, and the one weight that could tip it is free to go and do its other job. The second
insight follows from the first: the pawl can never be the rider, so the pawl goes second, and the
first rider's lever is what lets him ride without one.

## Likely failures and how players recover

Every one of these is played out by `recovery.mjs` (5/5 win, nobody dies):

- **Earth steps off pan A before Fire is under it.** Pan B sinks with Water on it. Earth jumps back
  onto A; B rises again. Costs a few seconds.
- **Fire rides first** (the nearer door looks like his). Earth lifts him, the gate opens, but the
  inner door wants the plate, and when Earth leaves for it the pan sinks: nobody can lean in under
  it but Fire, who is on it. Fire steps off onto his lip and the party starts the right way round.
- **Fire tries to stand in Earth's place on pan A.** He cannot reach pan A at all (his side of the
  scale is lava), and a light body against a light rider would only level the plank anyway.
- **In the swap, Water lands on Fire's head.** Two on pan B tie Earth, the pan levels and the gate
  shuts. Water walks off his head onto pan A, which tips the scale back, and the gate opens again.
- **Fire walks out from under the pan before Water is in.** The pan sinks with her. Earth comes back
  from the plate to lift it, Fire leans in again, Earth goes back to the plate.
- **Fire goes into the gallery before Water has come out.** Both are shut in, and nobody outside can
  stand on the raised pan. Fire drops through the grating under his lever into his corridor
  (96 px down; nobody jumps 96 px back up) and rides up again for the swap.
- **A lever pulled twice** turns its door off again; pulling it once more turns it back on.

Nothing in the level is spent: the scale returns whenever its loads change, the gate reopens
whenever someone stands on the raised pan, and both levers can be pulled again. There is no
checkpoint because there is nothing to lose. The only deaths are walking into the wrong liquid,
which is visible: the lava lip beside pan B is below the pan at every height a rider can be (the
pans never go below 544), and the lava under pan B is a tile further down.

## Shortcuts that were closed

Each is a script in `solution.mjs` that `check` runs and that fails for the reason given:

- **Fire rides first and Earth leaves for the plate** — the pan sinks under Fire (*fire timed out
  waiting for B up and the door open*).
- **A stack on the lowered pan instead of a rider on the raised one** (Water on Fire's head on pan B,
  Earth on the plate). The plank's swing is 40 px, and the rider's plate hangs where a body standing
  on the raised pan reaches it (472-480) but the top of a stack on the lowered pan does not (it
  stops 2 px short) — *water timed out waiting for the door*.
- **A boost**: Earth on the plate, Fire jumps with Water on his head on pan B and she jumps off at
  the top. She passes the rider's plate for a few ticks only, and the tall gate rises 4 px a tick,
  so it never opens far enough (*water never got into the gallery by a boost*). Proven genuine: with
  the gate wired to Earth's plate instead, the same script puts Water in the doorway.
- **After the lever, Fire jumps up through the grating instead of riding** (Earth on the plate): the
  gate wants a rider on the raised pan, and Fire under it is not one (*fire never got up through the
  grating*).
- **Someone at the seam of the two pans as a pawl** (standing on lowered pan A, leaning under raised
  pan B): the gap between them is 28 px, less than any body, so nobody fits there.
- **A gate held open with a head.** `check`'s ? note names the inner door. Holding it skips nothing:
  whoever stands under it is inside the gallery, and Fire coming in meets them head-on in a corridor
  two tiles high, where nobody passes anybody; to let him by the holder has to go up into the upper
  gallery, which lets the door shut on Fire or leaves the holder on the wrong side of him. The tall
  gate is opened only by a rider standing on the raised pan; a head under it is inside the doorway
  already, and the doorway's floor is the grating over Fire's lip, so nobody can come up under them.
- **Fire getting back in through his escape grating**: it is 96 px above his corridor's floor and he
  jumps 86; from the right hall the ceiling stops him short of it.

## The design, and what was tried first

The first version used a deep plank (four tiles of travel) with Fire's lava lip beside pan B. That
put the lip's lava face inside the band a rider's body sweeps as the pan rises, so Water standing at
the pan's right edge would have died mid-ride: a trap. The pan's travel was cut to 40 px, entirely
above the lava's surface, which also made the pawl easy to see (Fire stands in the lava right under
the raised pan). The rider's plate then had to tell a rider on the raised pan from a stack on the
lowered one; at 40 px of swing they differ by 10 px, enough for one plate (a 30 px swing would not
be). A lone door on "plate, rider, lever: two of three" let Fire skip his ride after the lever (plate
and lever), so the doorway was split into a gate that only the rider opens and an inner door that
the plate or the lever opens.

## Kinship with the campaign

The nearest campaign levels by ingredients are **Kiln**, **Assay** and **Heavy Hearted**, all of
which use a seesaw. In every one of them the plank is held where it is by weight: whoever or
whatever stands on the heavy pan. Here the weight leaves, and the plank is held from *underneath*,
by a light body that weighs nothing on it at all. No campaign level asks a player to stand under a
pan, and none splits the heavy player between a scale and a plate by putting a third player under
the scale.

## Review checklist (answered)

1. Not a campaign action (see above). 2. No element barriers: the liquids are lanes. 3. The order
is forced (shortcut 1) and nobody stands in for the pawl (lava) or the counterweight (ties).
4. The rule is shown when it happens (the pan sits on Fire's head) and named by a sign. 5. The quirk
is a means: the level is about who can be where. 6. Swapping any two elements breaks the solution.
7. Three switches and two locks, each with one meaning. 8. Every phase changes the state of the
scale or a door. 9. No precision anywhere. 10. A gem each, each a small detour. 11. The name is new.
12. Held gates answered above. 13. A rider on Fire's head is the stack shortcut, closed. 14. No plate
stands on a one-way ledge. 15. 20.6 s. 16. Three wrong plans, each with a visible reason.

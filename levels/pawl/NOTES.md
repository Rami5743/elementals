# Pawl

**Introduces:** a seesaw that keeps its tip with nobody on the other pan, because the raised pan
rests on somebody's head.

```
    0         1         2         3
    0123456789012345678901234567890123456789
 9  ###..................###D###############      D  x 24: the tall gate, open only while someone
10  ###..................###D###############         stands on the raised pan (plate p, x 21-22
11  ###.....................D#*...........##         row 14, a body's height above pan B up)
12  ###.....................D#.......l....##      D  x 25: the inner door, open only while Earth
13  ###.........*...........DDX#WWWW########         stands on his plate (x 4)
14  ###........*.........pp.DDX#############      l  x 33: Water's lever, over her water: Earth's
15  #XD..X.................=#######........#         door (x 2)
16  #XD.pX.@.@.............................#      =  x 23: the antechamber's grating, over
17  ###################==..L...............#         Fire's lava lip (row 17)
18  #####################LL#LLLLLL#.....@..#
```

The scale: pan A at x 19-20, pan B at x 21-22, each travelling 42 px: up at y 502, down at 544,
flush with the hall floor and with Fire's lip, never below the lava's surface (so nobody riding it
touches any lava). With pan B up, its underside is exactly one body above Fire's lip, **and exactly
one body above lowered pan A**: two places a light player can stand under the raised pan.

## The intended solution

1. **Water** jumps from the hall floor over pan A onto pan B (B sinks, A rises); **Earth** jumps onto
   pan A. Two against one: B goes up with Water, she touches the rider's plate, the gate opens.
2. **Fire** walks his lava corridor, hops up onto his lip and leans in under the raised pan.
3. **Earth** steps off pan A. Nothing moves: the pan rests on Fire's head. Earth walks to his plate;
   the inner door opens.
4. **Water** hops into the antechamber, through both doors, up into the gallery, over her water, and
   pulls the lever that opens Earth's door. She comes back to the inner door **while Earth is still on
   the plate** and waits under it: once he leaves, it is shut, and she is in the gallery for good
   until somebody stands on the raised pan again.
5. **Fire** comes out from under the pan, which levels, and hops onto its right half. **Earth** leaves
   the plate and jumps onto pan A: Fire rides up, and the gate opens on him.
6. Now Fire's ride needs the plate too, and Earth is on the pan again: the same problem as before,
   and Fire, the first pawl, is the rider. **Water** steps out through the gate and jumps over Fire
   down onto lowered pan A, and leans in at its seam with pan B: her head is under the raised pan.
7. **Earth** steps off pan A for the plate. Nothing moves: Fire's pan rests on Water's head this time,
   from the other pan. The inner door opens and Fire goes in, home.
8. Water steps off the pan and goes home; Earth, his door opened by Water's lever, goes home.

Solved in 25.6 s (par 55 s).

## Why each player is needed

- **Earth** is the only weight that lifts anybody (Fire and Water weigh the same, and a seesaw with
  equal pans goes to level) and the only body heavy enough for the plate. Each ride wants both at
  once, and there are two rides.
- **Fire** is the only one who can stand under the raised pan from beside it: the spot is a lava lip.
  He is the first pawl and the second rider, and his home is in the gallery.
- **Water** is the only one who can cross the water to the lever that opens Earth's door; she is the
  first rider and the second pawl.

`check` confirms the level cannot be finished while any one of them waits in their door.

## The insight

A seesaw holds a tip only while it is weighted, *unless something stops the pan coming down*: a pan
never crushes, so a head under the raised pan is a pawl, and the one weight that could tip the plank
is free to go and do its other job. The second ride turns it round: the pawl is now the rider, so
somebody else has to hold the pan, and the only other place one body under the raised pan is on the
*other* pan, lowered, right at the seam.

## Likely failures and how players recover

All played out by `recovery.mjs` (6/6 win, nobody dies):

- **Earth steps off pan A before Fire is under it.** Pan B sinks with Water. Earth jumps back on.
- **Fire rides first** (his home is nearer). When Earth leaves for the plate the pan sinks: nobody else
  can lean in from the lava lip. Fire steps off onto his lip and they start the right way round.
- **Fire walks out from under the pan before Water is in.** The pan sinks with her; Earth comes back
  from the plate, lifts it, Fire leans in again.
- **Water lingers in the gallery when Earth leaves the plate**, and the inner door shuts her in. Earth
  goes back to the plate, she comes to the door, he leaves again.
- **In the swap Water lands on Fire's head.** Two on pan B tie Earth; the pan levels and the gate
  shuts. She walks off his head onto pan A, which tips it back, and goes to the seam.
- **Earth leaves pan A before Water is at the seam.** The pan sinks under Fire; Earth comes back and
  lifts him again, Water takes her place at the seam, Earth goes.

Nothing is spent: the scale returns whenever its loads change, the gate reopens whenever someone stands
on the raised pan, the inner door whenever Earth is on the plate, and the lever can be pulled again.
Fire and Water can never both be shut inside (shortcuts 6 and 7 below). The only deaths are walking
into the wrong liquid: the pans never go below the lava, the antechamber's grating has no door over it
(so nothing can push anyone through it onto the lava), and there is a rock tile between Water's climb
and any lava.

## Shortcuts that were closed

Scripts in `solution.mjs` that `check` runs; each fails for the reason given.

1. **Fire rides first, Earth leaves for the plate:** the pan sinks under Fire.
2. **A stack on the lowered pan** (Water on Fire's head on pan B, Earth on the plate): with a 42 px
   swing the rider's plate (472-480) is reached by a body standing on the raised pan, not by the top of
   a stack on the lowered one.
3. **A boost** from pan B with Earth on the plate: Water crosses the rider's plate for a few ticks, and
   the six-tile gate rises 4 px a tick, never far enough. With the gate wired to Earth's plate instead,
   the same script gets her in, so the attempt is real.
4. **Fire jumps up through the antechamber's grating after the lever** (Earth on the plate): the gate
   wants someone on the raised pan.
5. **Fire's ride with nobody holding his pan** (Water stays inside): the pan sinks when Earth goes.
6. **Water props the inner door with her head** and Fire follows her in: he cannot get under it as she
   moves on.
7. **Water holds the gate with her head** and Fire climbs into the antechamber to follow her: same.
   These two answer `check`'s ? notes on both doors.

## What changed when the level was sent back

The first finished version reached 20.6 s by widening the walk between the scale and the plate. That is
undone: the layout is back to the compact one. The new phase is the second pawl. Before, Water's lever
stood in for Earth's plate, so Fire's ride needed no pawl at all. Now the lever opens Earth's door,
Fire's ride needs the plate like hers, and Water, let out by his ride, has to hold his pan from the
other pan. The plank's swing was set to 42 px so that the seam is exactly one body (at 40 px it was a
deliberate 28 px gap). Two hazards found while rebuilding were removed: the gate no longer stands over
the grating (a closing door pushes whoever is under it down through a grating, onto Fire's lava), and
Fire's lava crawl, which no longer had a job, is gone.

## Kinship with the campaign

The nearest campaign levels by ingredients are **Kiln**, **Assay** and **Heavy Hearted**, all seesaw
levels in which the plank is held where it is by weight. Here the weight leaves and the plank is held
from *underneath*, first from beside it, then from the other pan, by a light body that weighs nothing
on it at all. No campaign level asks a player to stand under a pan.

## Review checklist (answered)

1. Not a campaign action. 2. No element barriers: the liquids are lanes. 3. The order is forced
(shortcuts 1 and 5); nobody stands in for a pawl or the counterweight. 4. The rule shows itself (the
pan sits on a head) and a sign names it. 5. The quirk is a means: the level is about who can be where.
6. Swapping any two elements breaks it. 7. Two doors and one lever, each with one meaning. 8. Every
phase changes the scale or a door; no widened walks. 9. No precision. 10. A gem each, each a detour.
11. A new name. 12. Held doors answered (6, 7). 13. A rider on Fire's head is shortcut 2. 14. No plate
on a one-way ledge. 15. 25.6 s. 16. Three wrong plans, each with a visible reason.

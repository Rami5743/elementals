# Under the Ice

**Introduces:** a bridge whose maker is stranded under it. The lake can be frozen only from a pit
that Water alone can reach, down a water-floored crawlway she cannot climb back out of. The ice
the others walk on exists only while she is shut in beneath it, and the half of the level they
reach by crossing is the half from which she can be let out.

Fire + Water + Earth + Air. Motor challenge on: one real time window (the lift's turbine run) and
one moment of care (nobody may be on the ice when Water steps off the pad). Nothing else is
timed: Water can stand on the pad as long as anyone likes, and the scale holds the cell door for as
long as Earth stands on it.

## The map

- **The west bank** (x 5-11, row 11): everyone starts here.
- **The lake** (x 12-26, row 12): one row of water under a roof two tiles high, so nobody jumps
  it, no stack fits, and Air's glide dies in it. Water walks on it (a liquid is a floor to its own
  element); everyone else drowns. It is a pool wired to the one freeze pad.
- **The crawlway** (x 1-4, row 11): one tile high, floored with three tiles of water. Only Water can
  walk it; nobody can jump in it. At its end a five-tile drop (x 1) into...
- **The pit** (x 1-24, rows 17-19): under the west bank and the lake. The **freeze pad** is at x 4.
  Its only other way out is the **cell door** at x 25, three tiles high, into the cellar.
- **The east bank** (x 27-38, row 11): the four exits (x 35-38) and **Fire's torch** (x 34). In
  its floor: the **trapdoor** (x 28, a one-tile door the torch opens for good) down to the cellar,
  and the **lift** (x 29-33, five wide) parked flush at the top.
- **The cellar** (x 26-38, rows 15-19): the **scale**, a heavy plate wired to the cell door, lies at
  x 31, on the floor exactly under the lift's lowest stop. The **turbine** (top right, x 38) sends
  the lift down for 300 ticks after Air leaves it; then it rises again.

## The intended solution

1. **Water** walks out over the lake on her own water for her gem, comes back, walks the crawlway
   and drops into the pit. She stands on the freeze pad: the lake turns to ice.
2. **Fire, Earth and Air** cross the ice. Fire runs on to the torch and lights it: the trapdoor at
   the end of the lake opens, and Earth and Air drop straight through it into the cellar; Fire
   follows last. Water stays on the pad until they are all off the ice (it holds two seconds after
   she steps off).
4. **Earth** stands on the scale: the cell door opens, and Water walks out of the pit into the
   cellar (her gem was on the lake; Earth's is beside the scale, Air's under the turbine, Fire's
   on the east bank on his way to the torch).
5. **Earth steps off the scale** (the cell door shuts behind Water) so that the lift can land where
   he stood.
6. **Air** jumps into the turbine. The lift comes down, and the four of them have about two and a
   half seconds to jump aboard (it stands a tile above the cellar floor) before it rises. Air, who
   started it from the far corner, boards last.
7. At the top everybody walks to their exit.

The recorded solution takes 34.9 s; par is 90 s.

## Why each player is needed

- **Water**: the freeze pad answers only to Water, and the pit is reachable only along the
  water-floored crawlway. Without the ice nobody else crosses: the lake is fifteen tiles under a
  two-tile roof (the glide is a shortcut script below).
- **Fire**: only Fire lights the torch, and its trapdoor is the only way from the east bank into
  the cellar while the lift is parked at the top (the turbine that moves it is in the cellar). The
  turbine is the level's one element barrier; the torch is a switch.
- **Earth**: the scale is heavy, there is no boulder or crate in the level, and the cell door is
  the only way out of the pit. Without Earth, Water is shut under the lake for good.
- **Air**: the turbine answers only to Air, and nobody climbs the eight tiles from the cellar floor
  to the bank (a ladder on Earth's head falls well short, scripted below).

## The insight

The obvious reading of a freeze pad is "Water makes the bridge and walks over it with everybody".
Here making the bridge means going where nobody can follow and staying there: the pad is at the
bottom of a pit Water cannot climb out of, so she freezes the lake for the others and is left
behind under it. The second half of the level is the others realising that the only way to get her
back is to go round underneath, and that the weight that opens her cell sits on the one tile the
lift needs.

## Likely failures and how players recover

- **Water steps off the pad while someone is still on the ice.** The ice holds 2 s, then the lake
  thaws and whoever is on it drowns. They respawn; Water is still in the pit and simply steps back
  on the pad.
- **Earth stays on the scale when the lift comes down.** A lift never crushes: it stalls on Earth's
  head a tile above the floor and nobody can board. Earth steps out from under, or the turbine runs
  out and the lift goes back up; Air spins it again.
- **Earth steps off the scale before Water is out.** The cell door shuts in front of her; Earth
  steps back on.
- **Somebody misses the lift.** It rises with whoever made it. Air (from the top: through the
  open trapdoor) spins the turbine again; the lift comes down for the rest.
- **Someone is left on the west bank after Water has come out.** Earth opens the cell again, Water
  walks back in to the pad, the lake freezes, the straggler crosses, and Earth lets her out again.
- **Water goes into the pit before the others are ready.** Nothing is lost: she waits on the pad.

## Shortcuts that were closed

All three are scripts in `solution.mjs` that `check` proves fail:

- **Air glides over the thawed lake.** The roof two tiles above the water caps the jump; Air
  drowns about two tiles out (`air died at x=14`).
- **Fire (or Air) stands on the scale instead of Earth.** The scale is heavy; the cell never opens.
- **Fire climbs out of the cellar from Earth's head, no lift.** The trapdoor shaft is one tile wide and
  the cellar is five tiles high, so no boost fits; Fire's feet stay several tiles below the bank.

Others considered: nobody but Water survives the crawlway (its floor is water and its roof stops
any jump over it); the lift's shaft is closed by the parked lift, and the lift moves only for the
turbine in the cellar; nothing in the level is an object, so nothing can stand in for Earth on
the scale or jam the lift.

## Kinship with the campaign

Nearest is **Thin Ice** (this repo, 4p): also a pool whose frozen spell is the crossing. There the
pad stands beside the door off the ice and the pad-holder joins the queue; here the pad is in a
pit only Water can reach and cannot leave, so the crossing costs her her freedom and the level's
second half is the rescue. In the campaign, **Windmill** (4p) has the same parts (freeze pad,
pool, turbine-driven lift, heavy plate) as links in a chain reaction where each element powers the
next; its pad is an ordinary switch on the path. None puts the pad where its user is stranded, or
makes the rescue of the bridge-maker the second half of the level.

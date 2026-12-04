# Well Buckets — notes

**Introduces:** lifts that hang on one lever like the two buckets of a well. Half of them are wired
inverted, so whenever one is up its partner is down, and the stone and the only player who can push
it can never climb on the same throw.

## The map

Three storeys, one lever, four one-tile lifts.

- **The stone's lifts**, A (bottom floor to middle, x=16) and C (middle to top, x=26), stand flush
  with a floor at the end of a one-tile tunnel, so a stone can be pushed onto them. They go **up
  when the lever is on**, and each rises through a **grate** (`=`) in the floor above.
- **Earth's lifts**, B (bottom to middle, x=2) and D (middle to top, x=5), **hang a tile above a
  raised floor**, so Earth can jump onto them and a stone never can. They are wired **inverted**:
  up when the lever is **off**. B also rises through a grate.
- Each of the stone's lifts has a one-tile **guard door** in front of its foot (`guard0`, `guard1`),
  wired inverted to the same lever, so nobody can push the stone into the empty pit of a lift that
  is up (which would jam it for good).
- The **lever** is in Water's **gallery**, a crawlway under the bottom floor. Its only way in is the
  two-tile **hatch**, which opens while something heavy stands on lift A at the bottom (a heavy
  plate hangs there at rider height) or while the **scale** on the top floor is held.
- The **scale** (heavy plate, top floor, x=30) also opens Water's door on the top floor (`home`)
  and the **gate** on Earth's ledge in the bottom hall.

## The intended solution

The lever starts off: A and C down, B and D up.

1. Earth drops off the raised floor behind the stone and pushes it along the bottom tunnel onto
   lift A. The stone's weight on A opens the hatch; Water drops into the gallery, takes her gem and
   goes to the lever.
2. **On** (throw 1): A takes the stone up through its grate; B comes down; the hatch shuts — Water
   is sealed in with the lever from now until the stone reaches the scale.
3. Earth walks back and jumps onto B. **Off** (throw 2): B takes Earth up to the middle floor, and
   A goes back down **without the stone** — the grate keeps it on the middle floor.
4. Earth, arriving on the middle floor at the left, walks right behind the stone and pushes it
   along the middle tunnel onto lift C (down, and its guard open, since the lever is off).
5. **On** (throw 3): C takes the stone to the top floor; D comes down. Earth walks back and jumps
   onto D. **Off** (throw 4): D takes Earth up; C goes down and leaves the stone on the top floor.
6. Earth takes his gem and pushes the stone onto the scale. The hatch, Water's landing door and
   Earth's gate open, and stay open.
7. **The swap.** Earth's lifts are both up and their platforms fill their grates; the stone's lifts
   are both down, so their grates are open floors to drop through. Earth goes back down **the
   stone's wells**: Down through C's grate onto C, along the middle tunnel, Down through A's grate
   and all the way down A's shaft onto A.
8. Water climbs out of the gallery and waits on Earth's ledge; Earth passes under her, drops into
   the gallery and takes the lever. Water walks onto lift A.
9. **On**: A takes Water up. **Off**: A goes down and leaves her on the middle floor; C comes down
   for her. She walks onto C. **On**: C takes her to the top floor, where her door is open.
10. Earth climbs out of the gallery and goes up onto his ledge through the open gate.

Seven throws in all. About 49 s scripted; par 130 s.

## Roles

- **Earth** — the only one who can push the stone, so the only one who can load a lift with it;
  the only one heavy enough to hold the scale. In the second half, the lever's keeper.
- **Water** — the lever's keeper for the first half, sealed in with it; in the second half the
  passenger who rides the stone's own lifts to her door on the top floor.

## Why each player is needed

- The lever is reachable only through the hatch, and the hatch only opens for weight on lift A or
  on the scale. Weight on A going up is exactly what shuts it again, so whoever pulls the lever on
  the stone's first throw is shut in until the stone is on the scale — and Earth cannot both load
  A and be in the gallery. Without Water the stone never leaves the bottom floor.
- Only Earth can push the stone, and both pushes (onto A, along the middle tunnel onto C) need
  Earth to be on that floor at the time.
- Water's door is on the top floor, and her only way up is a lift somebody else works from the
  gallery: Earth. Earth's gate and her door both need the stone on the scale (shortcut 1 below).

## The insight

**The stone and its pusher climb on opposite throws.** Every throw that sends the stone up brings
Earth's lift down, and the throw that sends Earth up takes the stone's lift back down — which looks
like it would bring the stone down too, until you notice the grate that keeps it upstairs. So the
lever goes on, off, on, off, and Earth arrives on each floor one storey behind the stone, always on
the side he needs to push from. Then the whole machine is run backwards: the grates the stone came
up through are the only way down, and the two players swap jobs.

## Requirements of the hardest third

- **Steps that depend on each other:** load A → (hatch) Water in → throw → board B → throw → push
  onto C → throw → board D → throw → scale → descend the stone's wells → swap at the lever → three
  more throws. Three map states at least: everything at the bottom; stone on the middle floor and
  Earth chasing it; stone on the scale with every lock open and the machine run in reverse.
- **Two mechanisms whose interaction is the puzzle:** the paired lifts (one lever, inverted
  halves) and the grates (which turn a lift going down into a lift that leaves its load behind).
  Neither alone gets the stone up; together they decide who rides on which throw.
- **Interlock:** the first throw that lifts the stone off A's plate seals Water in the gallery
  with no way out until the stone is on the scale, two storeys up. Recorded here: *the throw that
  starts the climb is the one that locks the lever's keeper in, so she has to be there before it,
  and only the stone's arrival at the top lets her out.*
- **Counter-intuitive step:** Earth's way up is the lift that comes **down** when the stone goes up,
  and the stone's lift has to go back down empty for Earth to come up; at the end Earth has to go
  back **down** the wells he spent the level climbing, to hand the lever over.
- **One resource, several claims:** the one lever. Every throw moves both buckets, so each throw is
  claimed at once by the stone and by Earth (and, at the end, by Water), and they must be in the
  right places before it.
- **Order forced, not readable off the map:** nothing on the map says the inverted lifts are
  Earth's or that the second half exists; the scale opening Water's door upstairs only makes sense
  once you notice she has no way up of her own.

## Likely failures and how players recover

- **Water throws before Earth is aboard B (or D).** Earth's lift goes up empty and the stone's lift
  comes down empty (the stone stays on its grate). Throw twice more: costs a few seconds.
- **Earth boards a stone's lift instead** (A before the stone is loaded, or C). He goes up without
  the stone. When that lift is down again, its grate is a floor he can drop through (Down) back
  onto it: a detour, never a dead end.
- **Pushing the stone at a lift that is up.** The guard door is shut while the lift is away, so the
  stone stops in front of it; throw the lever and push again.
- **Standing under a guard as it shuts, or half on a hanging lift under the low roof.** The door
  rests on Earth and the lift stalls; it carries on as soon as Earth steps clear or centres
  himself on the platform (measured: a stall, not a jam).
- **Water tries to leave the gallery early.** The hatch is shut: she simply has to wait for the
  scale, which is the plan anyway.
- **Coming down the wrong wells at the end.** Earth's own lifts are up and their platforms fill the
  grates; he walks over them. The stone's lifts are down, so their grates are the way.
- **The stone pushed past the scale** on the top floor. The top hall is three tiles high, so Earth
  hops over it and pushes it back.

## Shortcuts that were closed

All three are scripts in `shortcuts` in `solution.mjs`, and `check` confirms each fails:

1. **Earth stands on the scale himself.** He can reach the top without the stone (stand on A to let
   Water in, then ride B and D on her throws), and while he stands there every lock is open, but
   Water is in the gallery and her only way up is a throw from that same gallery. When Earth steps
   off, the gate and her door shut again. Fails: Water never gets home.
2. **Put the stone on one of Earth's lifts.** They hang a tile above a raised floor; the stone stops
   against the step. Fails: the stone never reaches B.
3. **Ride up on top of the loaded stone.** The bottom and middle tunnels are one tile high, so
   nobody can jump there, and the lifts are one tile wide. Fails: Earth stays behind.

Also checked by hand: Earth cannot reach the lever (the hatch only opens for weight on A or on the
scale, and Earth on A is not in the gallery); a light player cannot hold the hatch or the scale
(both heavy); the stone cannot be dropped into an empty lift pit (guards); nobody jumps from the
raised floors to a grate (six and seven tiles up).

## Kinship with the campaign

Nearest is **Dumbwaiter** (`l46_dumbwaiter`): a lift carries a boulder past a ledge and the ledge
keeps it — the same grate trick that keeps the stone upstairs here. The difference is the pairing:
Dumbwaiter has one lift, while here every lift has an inverted partner on the same lever, so the
puzzle is not getting the stone up but *taking turns with it* — the stone and its pusher can never
go up together, and the order of the throws, the side Earth lands on, and the final swap of jobs
all come out of that. No 2-player level here uses paired inverted lifts; I aimed for an invented
idea and `node tools/novelty.mjs well_buckets` reports PASS (invented).

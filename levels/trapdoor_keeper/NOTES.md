# Trapdoor Keeper (`trapdoor_keeper`) — Fire + Water + Earth + Air

**Introduces:** the post on the trapdoor. Earth's heavy posts stand on two-tile cracked trapdoors
stacked in one chute, so the keeper only ever goes down by pounding through the post it is holding,
and the pound takes the whole panel, and whatever stands on its other half, down with it.

The map is three storeys joined by one two-wide chute (x25-26). The attic floor of the chute is the
first trapdoor, with the attic post (heavy plate) on its left half; the hall floor of the chute is the
second, with the hall post on its left half; the cellar post is on the cellar floor under the right
half. On the left of each storey a gate leads to a wing: the attic gate (attic post, berth or vane),
the hall gate (hall post or berth), and the home gate in the cellar, which latches once four keys are
held at once: the cellar post, the vane in the attic wing (Air only), the plate in the hall wing and
the plate in the cellar. The **berth** is a heavy plate on solid floor in the hall, wired to both the
attic and the hall gates. The stone starts in the attic wing; Fire and Water start on a loft above the
attic's floor, out of the stone's road.

## The intended solution

1. **Earth** stands on the attic post. The attic gate opens.
2. **Air** goes into the wing, hops the stone and stands on the vane, which holds the attic gate too.
3. **Earth** leaves the post (the vane holds the gate), walks into the wing, hops over the stone and
   pushes it out through the gate and along the attic **onto the post half of the first trapdoor,
   and no further**.
4. **Earth hops over the stone onto the far half.** This is the step that decides the rest: in the
   hall Earth has to be on the stone's right to push it left to the berth, and the hall chute has a
   wall hard against its right side, so there is no getting round the stone down there.
5. **Earth pounds.** Trapdoor, stone and keeper drop a storey together: the stone onto the hall post
   (the hall gate opens), Earth beside it. The attic post is gone for good; the attic gate is held
   now only by Air on the vane.
6. **Earth pushes the stone off the hall trapdoor, left onto the berth.** Now the berth holds the
   attic gate and the hall gate for the rest of the level. Earth goes back to the far half.
7. **Fire** comes down the chute into the hall, walks out through the hall gate and stands on the
   plate in the hall wing.
8. **Earth pounds again, alone**, through the hall post and onto the cellar post. Fire is on the
   wing plate, Air on the vane, Earth on the cellar post.
9. **Water** comes down the empty chute from the attic to the cellar and stands on the cellar plate:
   four keys, and the home gate latches open.
10. Everyone goes home: Water and Earth along the cellar; Fire back out of the hall wing through the
    hall gate and down the chute; Air back out of the attic wing through the attic gate and down the
    chute. Both of those gates are open only because the stone is on the berth.

Recorded solution: 40.6 s; par 120 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, hold a heavy post or break a trapdoor, and the
  only way any of those three things happen.
- **Air** is the only one who can turn the vane, one of the four keys of the home gate, and the vane
  is also what holds the attic gate while Earth fetches the stone.
- **Fire** and **Water** are the hall-wing key and the cellar key. The home gate needs four keys at
  once and the stone cannot be one of them (it has to be on the berth: see below), so with Earth on
  the cellar post and Air on the vane, both light players are needed. Either can take either plate.

## The insight

The keeper goes down only by destroying the post it stands on, and whatever shares the trapdoor goes
down too. So the stone must ride the first trapdoor and must not ride the second: once both posts are
gone, the only thing left that can hold the hall gate (for Fire, shut in the hall wing as the fourth
key) and the attic gate (for Air, shut in behind the vane) is the stone on the berth, and the berth is
on the hall storey. The stone can only get to the hall by falling with Earth, and Earth can only push
it to the berth if Earth landed on its right, which is decided up in the attic by which half each of
them stands on.

**Interlock.** Every pound costs something that cannot be had back. The first one destroys the attic
post: from then on the attic gate stands only on Air's vane until the stone is berthed, so Air cannot
leave the vane in the meantime. The second destroys the hall post, the hall gate's only other key, and
it has to happen while Fire is shut in the hall wing on the plate: the pound strands Fire there, and
only the stone already on the berth lets Fire out again after the latch.

**Counter-intuitive steps.** Earth must push the stone onto the trapdoor and *stop short*, then hop
over it, rather than push it all the way across; and the stone, having been carried down onto the hall
post where it holds the hall gate, has to be pushed *off* that post to keep the gate open.

## Likely failures and how players recover

- **The stone rides both trapdoors** (the plan the first pound teaches). The stone lands in the
  cellar, the home gate can still latch, and then Fire is shut in the hall wing and Air in the attic
  wing for good. Not recoverable: nothing goes back up. The first hint says so, and the fourth names
  the fix. Scripted as a shortcut that must fail.
- **Earth pounds the first trapdoor alone**, leaving the stone in the attic to keep the attic gate:
  the stone is then upstairs for ever, the berth is never held, and Fire is shut in the hall wing
  after the latch. Not recoverable; covered by the hints; scripted as a shortcut that must fail.
- **The stone on the far half, Earth on the post** (pushing straight across): the stone lands against
  the hall wall with Earth on its left, so it can never be berthed. Recoverable before the pound: the
  attic runs one tile past the chute, so Earth can hop round and push it back. Only if the stone is
  pushed right into that last tile is it lost (the first hint warns of the corner).
- **Earth walks into the wing and pushes the stone left.** Air is standing on the vane one tile from
  the wall, and Air's body stops the stone there (measured: it stops at x≈2.7), leaving a slot behind
  it wide enough for Earth: Air hops out, Earth hops into the slot and pushes the stone back out, and
  Air goes back to the vane. Costs a few seconds.
- **Air leaves the vane early.** While the attic post is gone and the stone is not yet berthed, the
  attic gate shuts with Air inside or outside; it reopens the moment the stone reaches the berth, so
  it only costs waiting.
- **Somebody stands on a trapdoor when Earth pounds**: they fall a storey with Earth. Harmless; the
  chute is everyone's way down anyway.

## Shortcuts that were closed

- **The stone keeps the hall gate from the cellar / rides along** — `the stone rides both trapdoors
  down with Earth` (fails: Fire times out waiting for the hall gate after the latch).
- **Leave the stone upstairs as the attic key** — `Earth pounds the first trapdoor alone and leaves the
  stone in the attic` (fails the same way: nothing holds the hall gate once the hall post is gone).
- **A light player holds the hall or attic gate**: both gates are heavy-only (posts and berth); the
  vane is Air's alone.
- **Climbing back up the chute or out of a wing**: the chute drops five tiles or more a storey, beyond
  any jump or two-high tower; a three-high tower can put Air (and only Air) back in the attic, which
  is where Air works anyway, and Earth and the stone never go up. The wings have rock above them and
  only their gate as a way out.
- **The stone as one of the four home keys**: only if it is in the cellar, which means it never
  reached the berth (the first shortcut).
- **Jumping a gate**: all three reach the ceiling of their storey.

On the audit's barrier count: it counts three element barriers here, the two cracked trapdoors and the
vane. The trapdoors are the mechanism itself, not scaffolding; the vane is the one element barrier
proper.

## Kinship with the campaign

The nearest campaign level is **Fault Line** (`l08_fault_line`): Earth breaks a cracked floor to go
down. There, breaking the floor is an obstacle being removed. Here every cracked floor carries the
very post the keeper is holding, so going down is giving up a key, and the pound is a lift that takes
the stone along or leaves it behind depending on where it stands. The nearest level in this repo,
**Drill** (`drill`), chains pounds through offset hatches in one descent; nothing there sits on the
hatches, and no gate depends on what rides them down.

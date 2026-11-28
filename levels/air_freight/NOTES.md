# Air Freight

**Introduces:** the ferryman is a key: Air is the only way down, and the lock that frees the last
passenger needs three bodies on the lower floor before that passenger can go, so Air has to park
itself down there as the third key, and the passenger it was freeing has to call it home again.

Four players start on a plateau above a sludge chasm; the exits are on the floor below. The only
ways between the two:

- **Down:** a glide. Air walks out of the launch tunnel and off the lip with one rider of any weight
  on its head (the tunnel is two tiles high, so a second rider is scraped off). The **launch door**
  opens while something heavy stands on the **helm** (Earth's one-tile-high nook) or on the
  **berth** (inside the boulder's alcove).
- **Up:** the **draught** in the far corner of the lower floor, which blows only while someone
  stands on the **call plate** upstairs. It lifts Air (and Air carrying Fire or Water, but never
  Earth) to a roof crawl that runs home and drops down a tall shaft into a one-tile-high corridor.
- The **alcove** in the corner of the plateau holds the boulder behind a door that opens, for good,
  once all three **keys** on the lower floor are held at once.

## The intended solution

1. Earth stands on the helm: the launch door opens. Water climbs onto Air; Air glides her down.
   Water stands on key 1.
2. Earth moves to the call plate: the draught blows and Air rides home through the crawl.
3. Earth goes back to the helm. Air glides Fire down; Fire stands on key 2.
4. Two keys are held and nobody else can come down: Earth cannot be flown while it is the only
   weight on the helm, and the boulder is still locked away. So **Air stands on key 3 itself**: the
   alcove opens.
5. Air is now stranded below. Earth, the only one left upstairs, steps off the helm onto the call
   plate; the draught blows and Air comes home.
6. Earth goes into the open alcove and pushes the boulder one tile onto the berth, which holds the
   launch door open for good. Earth climbs onto Air and Air glides it down.
7. Everyone walks to their exit.

The recorded solution takes 41 s; par is 120 s. (Earth may also call Air home in step 2 by letting
Fire or Water stand on the call plate; it is the same plan.)

## Why each player is needed

- **Air** is the only vehicle in either direction and the third body on the keys.
- **Earth** is the only body (before the boulder is free) heavy enough to open the launch door, and
  the only one who can push the boulder onto the berth.
- **Fire** and **Water** are two of the three keys below. Without either one, the keys can only be
  held by two bodies, the alcove never opens, and Earth can never fly.

The co-op checks confirm that no three of them finish while the fourth idles at its exit.

## The insight

The lock is counting bodies on the far bank, and there are only two passengers that can be put
there before it opens. The third body has to be the ferry itself. Once you see that, the rest
follows: a stranded ferry needs someone on the near bank to call it, and the only one left is
Earth, the very passenger the boulder is for. So Earth has to stay upstairs, and work the call
plate, before anything will carry it.

Hard requirements, answered before building:

- **Steps that depend on each other (14):** helm, flight 1, key 1, call, return, helm, flight 2,
  key 2, key 3 (Air), call, return, boulder to berth, flight 3, exits. In four states of the map:
  launch shut; launch open on Earth's weight; alcove open with Air stranded below; launch open for
  good on the boulder.
- **Two mechanisms whose interaction is the puzzle:** the launch door / glide (down, anyone, needs
  weight upstairs) and the draught (up, Air only, needs a body upstairs), tied together by the
  three-key alcove, whose quorum can only be met by grounding the ferry.
- **Interlock:** standing on key 3 strands Air below; leaving the helm shuts the only way down.
- **Counter-intuitive step:** the ferry parks itself on the far side, and the player who most wants
  to leave has to stay behind and press the plate that brings it back.
- **One resource, several claims:** Earth's weight is wanted on the helm for every launch, on the
  call plate for every return, and in the passenger seat for the last flight; the boulder exists to
  release that last claim.
- **Forced order, not readable off the map:** nothing shows that Air must be a key; the map shows
  three plates below and three non-Earth players, which suggests the wrong count.

## Likely failures and how players recover

- **"Earth goes first, someone light holds the helm."** The helm is a heavy plate; the launch door
  stays shut. No cost beyond the attempt.
- **"Stack Fire and Water on the helm to make it heavy."** The helm is in a one-tile-high nook:
  nobody can stand on anybody there.
- **"Fly Fire and Water down together."** The second rider is scraped off Air in the two-tile
  launch tunnel and is left in the room behind; Air has to come back for them.
- **"Wait for Earth; three keys need Fire, Water and Earth."** Earth can't come down. The fix is to
  notice that Air counts.
- **Everyone below and nobody on the call plate.** If Earth leaves the call plate before Air is
  home, Air waits below; Earth steps back on. If Fire or Water was carried back up by mistake, they
  can stand on the call plate or ride down again. Nothing in the level is spent except the boulder,
  and the boulder can only move one tile, onto the berth, where it is wanted. The abstract model
  of the level (every position of every player and the boulder) has **no reachable state from
  which the level cannot be finished**, with or without Air carrying passengers back up.
- **Falling into the sludge** from the lip (jumping without Air): a death, and the usual respawn.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails for the
stated reason:

- **Fire holds the helm so Earth can fly first:** the launch door needs a heavy weight and stays
  shut (Air times out waiting for it).
- **Water stands on Fire on the helm to make it heavy:** the nook is one tile high; Water cannot
  get onto Fire.
- **Air flies Water and Fire down together, stacked:** Fire is scraped off Water in the two-tile
  launch tunnel.
- **Fire jumps the chasm from the lip:** the chasm is 12 tiles wide; Fire dies in the sludge at
  about x = 19.6. Even a boost reaches about 8 tiles.

Checked by hand:

- **Climbing back into the crawl from the plateau** (to drop down the draught's column without
  Air): the shaft is ten tiles tall and opens into a one-tile-high corridor, so nobody can stand
  on anybody beneath it, and no single jump reaches.
- **Earth riding the draught:** at strength 0.9 Air carrying Earth does not rise, and Earth alone
  never rises.
- **The boulder in the wrong place:** it starts one tile from the berth in a two-tile-high alcove.
  Earth can only stand to its right (no room to hop over it), so the only move is onto the berth.
- **Seam of two plates:** the helm, the call plate and the berth are never adjacent, so nobody
  presses two at once.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (l33): a one-seat gondola that crosses while enough
switches are on, with some players on the wrong side. There the ferry is a machine powered by a
quorum, and nobody's body is part of the count that moves it. Here the ferry is a player, and the
quorum it has to satisfy is on the far bank: the ferry itself has to be counted, so it strands
itself and must be called home. **Weighbridge** (l90) shares the boulder standing in for a player
on a plate, and **Grand Works** (l43) has a thermal shaft, but neither has a vehicle that is also a
key.

Before this level, the session spent its first half on **Takeoff Weight** (seesaw-launched glides,
branch `claude/levels-4p`), which has no solvable layout with a forced solution; see that level's
RESUME.md.

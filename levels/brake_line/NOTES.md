# Brake Line

**Introduces:** a stone that starts lying on the lock it has to end on. The lock holds the road to
the brakes' posts open, so taking the key out of the lock is what shuts out the people it will
need: both brakes have to be at their posts before Air lifts it, and its one roll down the hill,
stopping on each brake in turn, carries it home onto that same lock.

Fire + Water + Earth + Air, motor off. Solution 37.9 s, par 80 s.

## The map

- **The shelf** (top right, row 2). Everyone starts here. From west to east: the crest of the hill,
  a two-tile-high area, a **lintel** at x=30 (one tile high: it scrapes a stone off a head), the
  east end with **Air's lift** (x=32–33, flush with the floor at the top of its shaft) and Air's
  **turbine** above it, then **Earth's bay**: the **hatch** (x=35), the bay cell with two timed
  **bay buttons**, the **inner door** (x=37) and Earth's door.
- **The hill** runs down-left from the crest to the foot of the map, and it is split into zones
  nobody walks between:
  - slope 1, then **sill 1**: one tile of water under the tunnel's grating, and a one-tile drop;
  - **Water's zone**: the landing slope, berth **H** and Water's **post** below it, then
    **sill 2**: one tile of lava and a three-tile drop (Fire can never climb back up it);
  - **Fire's zone**: the landing slope, berth **L** and Fire's **post**, then **sill 3**: one tile
    of water and a two-tile drop;
  - **the lock**: a little room floored with three gratings, the heavy plate (the **anvil**) on
    all three, and the stone lying on it at the start.
- Above each post is a hole three tiles high and a **niche** beside it. Water's niche leads along
  a one-tile crawl floored with **water** and up to the tunnel; Fire's niche along a crawl floored
  with **lava** and up his own long diagonal to the tunnel's west end.
- **The tunnel** runs along the top from the crest to the exit room in the far west. It hops over
  slope 1 and sill 1 on two gratings, and **gate X** stands in it between Water's branch (east)
  and Fire's (west). X is open exactly while the stone lies on the anvil. The exit room (Fire,
  Water, Air) is beyond X.
- **Air's way**: her lift goes down its shaft while the turbine runs; at the bottom a crawl
  floored with **mist** runs west under the whole hill to beneath the lock's gratings, with a nook
  for her gem, and a **call button** by the lift brings it down again. From the lock room a hole in
  its west wall drops back into the crawl.
- Each berth opens its door only while **two** things press at once: the heavy plate where the
  stone parks, **and** the light plate of the post below it, where the brake stands.
  H + Water's post open the hatch; L + Fire's post open the inner door. Two pressed bay buttons
  (one press of Interact in the bay) open the hatch from inside.

## The intended solution

1. **Fire goes first.** He hops from the crest onto the tunnel's grating, runs west through
   gate X (open: the stone is on its lock), down his diagonal, takes his gem over the lava crawl,
   and drops down his hole onto **his post** in his zone.
2. **Water walks down the hill**: slope 1, across her own water on sill 1, down into her zone, and
   onto **her post**.
3. **Air takes the key out of the lock.** She touches her turbine and rides the lift down, takes
   her gem in the nook, walks west along the mist under the hill, stands under the stone and jumps
   up through the grating: it rides on her head. **Gate X shuts** (Fire is already through). She
   drops out of the lock room into the crawl, walks back east, presses the call button and rides
   the lift up, and walks west under the lintel, which scrapes the stone off onto the shelf. She
   hops up into the tunnel, out of its way.
4. **Earth rolls the stone over the crest.** It runs down slope 1, across sill 1 and stops dead
   against Water, on berth H. With Water on her post, **the hatch opens**. Earth jumps for his gem
   over the crest and walks east into the bay.
5. **Water steps aside** only now: straight up her hole into her niche (if the stone was resting
   on her shoulder it hits the roof of the zone and is knocked back down). The stone rolls on,
   across her lava sill, falls three tiles into Fire's zone and stops against Fire on berth L.
   The hatch has shut behind Earth; **the inner door opens**, and Earth walks into his door.
6. **Fire steps aside** last. The stone rolls on across the last sill, drops into the lock room
   and comes to rest on the gratings: **on the anvil, its own lock. Gate X opens again.**
7. Water (gem over her crawl) and Air walk west through X to the exit room; Fire walks home along
   his lava and his diagonal.

## Why each player is needed

- **Earth** is the only one who can push the stone, so only he can send it over the crest; and his
  door is the one the two berths open.
- **Air** is the only one who can get under the lock (the crawl is mist) and the only one who can
  lift the stone at all: it rides on her head up the lift and is scraped off for Earth.
- **Water** is the only one who can stand at berth H: her zone is behind water on both sides
  (sill 1, her crawl). Without her the stone rolls straight past and the hatch never opens.
- **Fire** is the only one who can stand at berth L: his zone is reached only along his lava crawl,
  and Water's lava sill and the three-tile drop keep everyone else out. Without him the inner door
  never opens.
- `check` confirms the level cannot be finished with any one of them idle in their door.

## The insight

The stone is lying on its lock, and the lock is what keeps the brakes' road open. Everyone's
first instinct is to send Air for the stone straight away, and that is exactly the move that
strands Fire on the wrong side of gate X. So the order is backwards from how it looks: the brakes
go and stand at empty posts on a hill with no stone on it, and only then is the key taken out of
the lock. Nobody has to put it back: the same roll that does the stone's two jobs ends on the lock
and opens the road home.

Second insight, smaller: a berth is only a key while the stone is *held* there. A stone that rolls
past opens nothing, so a brake cannot be replaced by timing, and each brake must stay put until the
person their berth is for has gone through.

Design requirements (references/difficulty.md), answered:
- **Steps that depend on each other:** Fire through X; Water to her post; Air down, under the
  lock, lift; Air up, lintel; Earth pushes; Earth into the bay; Water aside; Earth home; Fire
  aside; the stone home; Water and Air through X. Swap any two and it fails or costs a round.
- **States of the map:** X open (stone on the lock) / X shut and the stone in Air's hands /
  stone at H with the hatch open / stone at L with the inner door open / stone home and X open.
- **Two mechanisms whose interaction is the puzzle:** the lock and its gate X (the stone's resting
  place decides who can walk the tunnel) and the brake line (bodies decide where the stone rests).
  Each stop of the stone on the hill takes it away from the lock.
- **Interlock / cost:** taking the stone off the lock shuts X; each brake stepping aside shuts the
  door it held, behind or in front of somebody.
- **Counter-intuitive step:** fetch the stone last, not first; send the brakes to stand where
  nothing is happening yet.
- **One resource, several claims:** the one stone is wanted on the lock (X), at H (hatch) and at
  L (inner door), and can only be in one place.
- **Two plausible wrong plans:** (1) Air fetches the stone at once: X shuts in Fire's face.
  (2) Water steps off as soon as the stone reaches her (she has "done her job"): the hatch shuts
  before Earth is in. (3) Fire lets go as soon as the inner door opens: Earth is shut in the bay.
- **Order forced, not on the map:** X is far from the lock, and nothing at the posts says why
  anyone should stand there before the stone exists.

Length: 37.9 s, over the 30 s mark; no phase is a walk for its own sake (Air's trip is the "take
the key out" phase, and everyone else is placing themselves for the roll meanwhile).

## Likely failures and how players recover

Every lost round ends with the stone back on its lock, so the round is simply played again.
`recovery.mjs` plays three of them to a win, nobody dying:

- **Air lifts the stone before Fire is through X** (case A). She presses Down where she stands:
  she drops back through the grating and the stone stays on the lock, X opens again. Fire goes
  through, and she takes it a second time.
- **Water steps off too soon** (case B): the hatch shuts on an empty bay, the stone goes on to
  Fire, who lets it go home. Air fetches it again; Water and Fire drop back onto their posts down
  their own holes; Earth pushes again.
- **Fire steps off too soon** (case C): the inner door shuts with Earth in the bay. Earth presses
  Interact on the bay buttons (they open the hatch from inside for five seconds), walks out, and
  the round is played again.
- Earth pushes before Water is on her post: the stone runs past H (opening nothing) to Fire or to
  the lock. Another round.
- Air misses the lift at the bottom: the call button brings it back; at the top the turbine sends
  it down again. A player who falls into the shaft while the lift is down lands on it and rides back
  up.
- Deaths: only by walking into another element's liquid (the sills, the crawls, the mist), or by
  pressing Down on the tunnel's gratings over the water. All of them are in plain sight and off
  everyone else's way.

## Shortcuts that were closed

- **A stone rolling past a berth opens its door for a moment**, long enough to slip through. Every
  berth door needs the brake's post plate as well (`required: 2`), so only a *held* stone counts.
  Shortcuts: "Earth slips into the bay while the stone rolls past an empty berth H" and "Earth
  slips home while the stone rolls past an empty berth L". Both fail (the doors never move).
- **Air takes Water's place** (hop over sill 1 into Water's zone after delivering the stone): sill 1
  is under a one-tile roof and the zone below a one-tile drop; every kind of hop off the crest
  either lands in the water or comes up through the tunnel grating into the tunnel. Shortcut "Air
  hops over the water and takes Water's post" fails. (Probed separately: no hop gets her past Fire's
  lava crawl either.)
- **Fire rides on Water's head into her zone and brakes both berths** (her water would carry him,
  and from there his own lava sill would let him walk the stone down to L): slope 1 runs under the
  tunnel's grating, which takes any rider off the carrier's head. Shortcut fails: Fire is left
  standing on the grating.
- **Fire walks down to Water's zone, Water down to Fire's:** her sill is lava, his zone is three
  tiles below it with a two-high roof, so neither can stand on the other's berth.
- **Earth or the bay buttons:** the buttons are inside the bay, two of them on one tile so that one
  press counts twice (the hatch needs two of its four inputs); from outside nothing but the held
  stone and Water's post opens it.
- **Heavy plates without the stone:** the anvil and both berths are heavy; Earth never reaches the
  lock room (mist), the zones (liquids) or the hill below slope 1.
- **Air carries the stone down the hill herself:** the lintel takes it off her head before she can
  leave the shelf westward, so she can never bring it to a berth or past a brake.
- **? notes from check (gates held open with a head):** the hatch can be held by a body when Water
  steps aside; that lets Earth come in later than intended but skips no one: the hatch still opens
  only on the stone held at H with Water on her post, and the inner door still needs Fire. The inner
  door can only be held by Earth himself, on his way home.

## Kinship with the campaign

Nearest campaign levels: **Avalanche** (a boulder down a long slope, stopped on a plate by a body)
and **Brake** (2p: a partner on the slope stops a boulder for a lift). Both are about getting one
stone to one place by standing in its way. Here the stone stops twice, each stop only counts while
it is *held*, each brake is fixed to its zone by its own liquid, and the real puzzle is the order
around the hill: the stone's starting place is its finishing place and its lock, so it must be
taken away from where it is needed first, by Air, from underneath, with everyone already posted.
Closest in this repo: **Chockstone** (3p, two berths for one brake on a slope). This level's core
differs in the lock that opens the brakes' road and in the round trip.

Novelty: `node tools/novelty.mjs brake_line` passes as **invented** (`stone-rounds-back-onto-its-own-lock`,
added to `tools/ideas.mjs`). It flags the core tag as near Halfpipe's "catch-the-stone-on-its-way-back"
and Wrong Floor's long stone/back tag: the shared words are only "stone" and "back". Halfpipe
catches a stone swinging back in a trough; Wrong Floor flies a stone up on a rope. Neither has a
stone that starts on the plate it must end on and has to be taken off it first.

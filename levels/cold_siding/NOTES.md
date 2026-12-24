# Cold Siding (`cold_siding`) — Water + Earth + Air

**Introduces:** a freezer shut in behind a door whose keys are both on the far side of her ice, so the only key that can let her out is one that outlasts the player who turns it: Air's turbine clock, not Earth's post. And when her door opens she has to stay on her pad, because the player who opened it still has to come back over her ice.

Three players, motor challenge **off**: nothing in the solution is timed tightly. The loft door stays
open 8 s after Air's turbine (she and Water need about 3 s of it), the ice is held for as long as Water stands
on her pad, every jump is a hop over a one-tile stone, step or sludge sill, and the only waits are for
a partner.

## The map

- **The tunnel** (row 19, x9–22) is one tile high: nobody jumps in it, nobody passes anybody, and a
  stone in it is a wall. Two tiles of its floor (x19–20) are a **pool** of Water's water, ice while
  Water stands on her **pad** and for one second after she steps off. Water walks it either way; Earth
  and Air only on ice; the stone only slides over it on ice (on water it drops in and floats, moored).
- **The stone** starts on **the post** (a heavy plate) in the tunnel's west mouth, corking it. The post
  holds two doors open: **the loft door** (east hall, in front of Water's pad) and **the gallery door**
  (the middle of the high gallery).
- **The turbine** stands just inside the tunnel, east of the stone: nobody can reach it until the stone
  has gone. It holds the loft door open for 8 s after Air touches it.
- **The gallery** runs over everything. A thermal (1.54) at the west end lifts Air, or Air with a
  partner on her head, never Water or Earth alone; a breeze (0.9) at the east end lifts only Air; each
  end has a drop beside its shaft.
- **The berth** (a heavy plate in the east hall, against a one-tile step) holds **the home gate**, which
  stands over a tile of sludge. The homes are behind it; Water's loft and her home are on the same side.
- Signs: *The turbine holds the loft 8 s.* and *Ice lasts 1 s after Water steps off.*

## The intended solution

1. Water climbs onto Air's head. Air walks into the thermal and carries her up, along the gallery
   (its door held by the stone) to the east drop. Water drops into the east hall and walks into the
   loft, takes her gem and stands on her pad. The pool freezes.
2. Air goes back west over the gallery while its door is still open, drops into the west hall and
   takes her gem.
3. Earth pushes the stone off the post, through the tunnel, over the ice, onto the berth. The home
   gate opens. The loft door and the gallery door shut: **Water is shut in**, which is right, because
   she has to keep the ice for the push anyway.
4. Earth hops over the stone onto the step, takes his gem, and goes home through the home gate.
5. Air walks into the tunnel, now open, and touches the turbine. The loft door opens for 8 s.
6. **Water stays on her pad.** Air walks east over the ice, out of the tunnel, over the stone and
   through the home gate.
7. Only now does Water step off her pad and walk out of the open loft door to her home.

Solved in 27.8 s; par 60 s (twice the solution, rounded up to the next 5 s).

**Length.** The level is under 30 s. The further phase tried was sending Earth home to the west hall,
so that after the push he too has to come back over the ice before Water may leave, and has to be
out of the tunnel before Air walks in. It changed nothing anyone has to work out (it is the same
"stay on the pad" a second time, plus a long walk), so it was left out rather than padded in.

## Why each player is needed

- **Water** is the only one who makes ice: the pad answers only to her, and without ice neither the
  stone nor Earth nor Air can cross the pool. She is also the only one who can be shut in to hold it.
- **Earth** is the only one who can push the stone, and the only body heavy enough to stand in for it
  on the post (which is the wrong plan, see below).
- **Air** is the only ferry over the gallery (the thermal lifts nobody else, and Water cannot get past
  the stone in the tunnel), and the only one who can work the turbine, the one key that keeps the loft
  door open after its holder has gone.
- `check` confirms that the level cannot be finished while any one of them waits in their home.

## The insight

The loft door has two keys on the far side of Water's ice, and whoever turns one has to come back
over that ice afterwards. Earth's post holds the door only while he stands on it, so if he frees her
he is left on the wrong side when the ice goes. Air's turbine keeps the door open for 8 s after she
leaves it, so she can set it going and walk home while Water still holds the ice. And so the door
standing open is not Water's signal to leave: she leaves when Air is across.

## Likely failures and how players recover

- **Water walks out the moment her door opens.** The pool thaws while Air is still on the west side
  (the turbine is nine tiles from the pool, and the ice lasts one second). Air stops at the water,
  touches the turbine again, Water walks back in and onto her pad, Air crosses, Water leaves.
  (`recovery.mjs` A.)
- **Earth goes back over the ice to the post to free her.** The door opens, she walks out, and the
  thaw strands Earth west of the pool. The post still holds her door, so she walks back in and onto her
  pad; Earth steps off (shutting her in again) and crosses; Air frees her properly. (B.)
- **Water steps off her pad during the push.** The stone drops into the pool and floats there, moored,
  corking the tunnel. She steps back on; on ice the stone slides again and Earth pushes on. (C.)
- **Air flies over alone at the start**, or drops into the east hall before the ferry. The breeze
  takes her back up, and the gallery door is still open while the stone is on its post. (D.)
- **Earth pushes the stone before there is ice.** It drops into the pool and floats there; both doors
  shut. Earth stands on the post instead, which opens them again; Air ferries Water to her pad; Earth
  steps off and pushes the stone on over the ice. (E.)
- Air may also go the long way to the turbine (drop east, back through the home gate and the tunnel);
  that is not a mistake and works the same. (F.)
- Nothing can be lost for good: the stone, wherever it is moored, slides again on new ice; the turbine
  can be touched any number of times; the post is always there. Anybody on the pool when it thaws has
  a full second to take the one step off it.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails.

- **Earth frees Water from the post and races the thaw home**: Earth dies at the pool, which thawed a
  second after she stepped off (he needs two seconds to get there from the post).
- **Water walks out the moment the turbine opens her door**: Air reaches the pool after it has thawed.
- **Air props the loft door with her head as the stone leaves**: a door resting on Air stops 28 px up,
  and Water is 30 px tall, so she cannot get out under it. (Earth, who would be tall enough, is in the
  west hall pushing the stone at that moment.)
- **Water steps off her pad as the push starts, hoping the leftover ice will do**: the stone reaches
  the pool after the thaw and drops in; Earth cannot follow.
- **Air spins the turbine and flies home over the gallery** instead of walking over the ice: the
  gallery door shut when the stone left the post.
- Not scripted, because nothing reaches it: the gallery floor is fourteen tiles above both halls, far
  above any boost (two players reach about seven, three about eleven); the gallery door could rest on
  Air's head, but only Air ever needs the gallery after the push, and she cannot hold the door and go
  through it; the home gate stands over sludge, so nobody can hold it; the berth is against a step, so
  the stone can never be pushed on into the home gate's doorway.
- `check` lists no gate that a body can hold open.

## Kinship with the campaign

The nearest campaign levels are **Ore Run** (a boulder on the wrong side of the river) and
**Tidewater** (one freeze pad and a crossing that thaws). In Ore Run the boulder is simply carried
over; here the boulder's first push is what shuts the freezer in, and the puzzle is getting her
out. In Tidewater the pad's two pools take turns; here there is one pool and the question is which key
can open her door without stranding its holder. The shut-in itself comes from this repo's two-player
**Borrowed Ice**, where Earth walks back over the ice to his post to free Water; here that is exactly
the plan that fails, because a third player has to come home over the same ice, and only Air's clock
can stay behind for her.

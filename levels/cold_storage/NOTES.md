# Cold Storage (`cold_storage`) — Water + Earth

**Introduces:** one freezer for two lakes, who can change from one lake's cell to the other only while something heavy stands on the plate between them.

Two players, motor challenge **off**: nothing in the solution is timed (Water stands on a pad for as
long as anyone likes; a lake stays ice for 5 s after she leaves its pad, which only matters as grace),
the only jumps are easy hops up into the cells and for the gems, and every mistake can be undone in
place (`recovery.mjs`).

## The map

- **One corridor, one tile high**, from the home gate (x5) to the far keel (x35). Nobody can jump in
  it, nobody can ride on anybody, and nobody ever passes the stone: Earth starts behind it and stays
  behind it, so it can never be pushed the wrong way into a corner.
- **Lake 1** (x10–20) and **lake 2** (x25–32): Water's water. Water walks on both whether they are ice
  or not; Earth (and the stone) only on ice. Each freezes while Water stands on its pad.
- **The home plate** (x7, heavy), under the stone at the start. **The island plate** (x22, heavy),
  between the lakes.
- **Cell A** (pad for lake 1), up a hole in the roof over lake 2 (x27). Its wide door is open while
  something heavy is on the home plate **or** the island plate.
- **Cell B** (pad for lake 2), up a hole at the far end (x33). Its wide door is open only while
  something heavy is on the island plate.
- **The keel** (x35): a heavy plate in a hole over sludge. Only the stone, floating there, can press
  it. It opens the home gate to both exits.
- Sign: *Ice only while Water is on its pad.*

## The intended solution

1. Water walks over lake 1 and the island onto lake 2, hops up into cell A (open: the stone is on the
   home plate) and stands on pad A. Lake 1 freezes.
2. Earth pushes the stone off the home plate. Cell A shuts behind Water — she is shut in on her pad,
   which is what keeps lake 1 ice under him.
3. Earth pushes the stone over lake 1 and **stops it on the island plate**. Both cell doors open.
4. Water leaves cell A (lake 1 thaws, Earth is on the island), drops onto lake 2, walks it to the far
   end and hops up into cell B, onto pad B. Lake 2 freezes.
5. Earth pushes the stone off the island plate (both doors shut: Water is shut in on pad B) and over
   lake 2 into the keel. The home gate opens.
6. Earth walks back over lake 2 — Water is shut in, so it holds — and **stands on the island plate
   himself**. Both doors open again.
7. Water leaves cell B (lake 2 thaws behind Earth), walks back over lake 2 and hops up into cell A,
   onto pad A. Lake 1 freezes.
8. Earth steps off the island plate: cell A shuts on her again, and lake 1 holds while he walks home
   over it and stands on the home plate. Cell A opens.
9. Water walks out, home over the thawing lake 1, takes her gem over the gate and stands in her
   door; Earth, who left the plate once she was out, has taken his and stands in his.

31.3 s; par 65 s (twice the solution, rounded up to five seconds).

## Why each player is needed

- **Water** is the only one who can be on the lakes while they are water, and the only one who can
  make ice. She has one body and there are two lakes, so where she stands decides which half of the
  level Earth can use.
- **Earth** is the only one who can push the stone, and the only heavy body besides it. He is the
  stand-in for the stone on both plates: on the island so Water can change cells after the stone has
  gone on, and at home so she can get out at all.

## The insight

Being shut in is the service, not the trap: Water's door shuts exactly when the weight moves on, and
she is standing on her pad when it does, so the ice under the weight cannot fail. The second half
follows from that: she can only hold one lake, the only moment both doors are open is while the
island plate is weighted, so the stone has to stop halfway, and later Earth has to walk all the way
back out to the island and stand still there — the exit already open behind him — so that she can
come back to the near cell and give him his road home.

## Likely failures and how players recover

- **Earth walks onto lake 1 before it is ice.** He drowns (a visible pool of the wrong liquid). The
  only death in the level; it is in the first second and the start is two steps away.
- **The stone is pushed past the island plate** onto lake 2, which is still water: it floats there and
  nobody can move it. Earth stands on the island plate himself, which opens both doors; Water drops
  out of cell A beyond the stone (the hole is two tiles past it), goes to cell B, and once lake 2 is
  ice Earth steps off the plate and pushes the stone on from where it floats. (recovery case 1)
- **Earth leaves the stone halfway over lake 1 and goes home to the home plate** to "let her out". She
  can come out, and lake 1 thaws under the stone; she goes back onto pad A, Earth steps off the plate,
  and pushes the stone on. (recovery case 2)
- **Water tries cell B first.** Its door is shut until something heavy is on the island plate; she
  drops back and goes to cell A. (recovery case 3)
- **After the keel Earth walks straight home.** Lake 1 is water (Water is in cell B): he cannot, and
  has to go back to the island plate. (A shortcut script; Earth drowns if he walks on.)
- **Water steps off a pad while Earth is on that lake.** Only possible while her door is open, i.e.
  while the island plate is weighted and Earth is somewhere else; the ice gives him 5 s, more than the
  about 2.3 s a crossing of lake 1 takes.

No state is unwinnable: a cell door shut with Water outside is opened by Earth standing on a plate he
can always reach from where he is, a floating stone is pushed on as soon as its lake is ice, and the
only thing that cannot be undone, the stone in the keel, is the goal.

## Shortcuts that were closed

- **Holding a cell door with her head.** The cell doors are wide doors, which shove a body out of
  their path and shut instead of resting on it. Shortcut script: Water steps into cell B's doorway as
  the stone leaves the island and tries to go home while Earth races the thaw — the door shuts in
  front of her.
- **Earth over the lakes without ice.** Lake water kills him; the corridor is one tile high, so he
  cannot ride on Water's head or jump. Shortcut script: Earth pushes the stone straight in.
- **Earth home straight after the keel.** Shortcut script: he drowns on lake 1.
- **Racing the thaw.** The lakes hold 300 ticks after a pad is left, but no cell can be left while its
  door is shut, so there is never a moment when Water is free and Earth needs the ice she left.
- **Earth standing in for the stone at the keel.** The keel plate hangs in a hole over sludge: any
  body in its sensing row is in the sludge.
- **The stone pushed the wrong way.** Earth starts behind it in a one-tile corridor and can never get
  in front of it, so it only ever goes east.
- `check` lists the home gate as a door that can be held with a head: it opens once, for good, when
  the stone floats in the keel, and nobody is under it before that, so holding it skips nothing.

## Kinship with the campaign, and with Borrowed Ice

No campaign level for two players has a freezer shut in by the weight she serves. The nearest level
here is **Borrowed Ice** (`borrowed_ice`), and this level starts from its mechanism: a stone props the
freezer's door, moving it shuts her in, and the pusher becomes her key. `novelty.mjs` flags the core
as close for that reason. What is different is what the level is about: Borrowed Ice has one lake, one
freezer's loft, and one walk back. Here there are two lakes and one freezer, so the puzzle is the
relay: the stone must be stopped halfway on the island plate because that plate is the only thing
that opens both cells at once, and the heavy player must return to the island, with the exit already
open, and stand still while she changes cells, before he can go home and let her out. A player who
has solved Borrowed Ice knows step 2; steps 3, 6 and 8 are the new part.

## Length

31.3 s. The second lake and second cell are the phase beyond the core; nothing is padding — every
crossing is one the ice has to be arranged for.

## What I tried to invent first

The first draft was a single lake and a single cell (16 s), which turned out to be Borrowed Ice's
idea almost exactly. The two-lake relay, with the island plate as the only moment both cells are open,
is the idea this level adds, coined as `freezer-changes-cells-only-on-the-middle-weight`.

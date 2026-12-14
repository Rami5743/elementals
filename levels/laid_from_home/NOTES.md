# Laid From Home

**Introduces:** a bridge that only home can lay. The deck over the pit is a wide door that exists only
while something is over it, and it is hinged on the home bank, so it grows under whoever walks out
from home and never under anyone coming from the east (whose gate stays shut while the deck is
empty). Every return therefore needs somebody already home, standing on the deck. The only way home
without it is a crawl under the floor flooded with water, so Water is the bridge-layer: she goes home
first, alone, every time nobody else is there.

Fire, Water and Earth. Motor challenge off: nothing needs timing. The torch stays lit, the bridge
waits as long as anybody stands on it, the cell stays open as long as Fire sits in his seat, and every
jump is a standing hop of a tile or two onto wide ground.

## The intended solution

The party starts in the east hall. Earth and the stone are shut in a cell behind a door and a wall of
flames. Home (west) holds the torch, the heavy plate (the scale) and, through a one-tile tunnel, the
three exits.

1. Everyone walks to the pit and finds the east gate shut and no bridge. **Water** drops through the
   trapdoor ledge at x=22, swims home along the flooded crawl and comes up through the ledge at x=12.
   (Her gem is over the step at home.)
2. **Water walks out onto the deck from home.** It grows under her, and the east gate opens while it is
   loaded. **Fire** crosses, hopping over her.
3. **Fire lights the torch** at home. The cell door wants two things at once, the torch and Fire
   sitting in his seat, and the seat is in the east.
4. **Water goes back out** (from home the bridge grows under her again), and Fire follows her. Fire takes
   his gem by the cell door, drops through his own trapdoor at x=25 and walks the lava crawl into the
   seat, a dry pocket at its end. The cell opens.
5. **Water douses the flames.** Now the stone can come out, but nobody is home: Fire is in his seat,
   Water at the cell, Earth inside it. **Water swims home a second time** and walks out onto the deck.
6. **Earth pushes the stone** out of the cell and along the hall to the east gate. When it is past his
   trapdoor, Fire comes up and closes in behind Earth.
7. With Water on the deck the gate is open. Earth pushes the stone over the bridge (Water steps home
   ahead of it, up the step past the scale) with Fire right behind him, so the deck is never empty
   under anybody. The stone stops on the scale against the step, and the exit gate opens.
8. Everyone hops the stone, goes up the step and through the tunnel: Water, Earth, Fire.

27.5 s, par 55 s.

## Why each player is needed

- **Water** is the only one who can get home without the bridge: the crawl is one tile high and full of
  water. She lays the bridge twice, and she is also the only one who can put out the flames in front of
  the stone.
- **Fire** is the only one who can light the torch, and the only one who can sit in the seat: it is at
  the end of a lava crawl. The cell opens only for both at once, so he has to be home first and in the
  east afterwards.
- **Earth** is the only one who can push the stone, and the stone is the only thing besides him heavy
  enough for the scale. He cannot stand on the scale himself: he has to be in his own exit.

## The insight

The bridge cannot be called from the east. Whoever wants to come home needs somebody already home, and
the only one who can get there alone is Water, by the crawl. The second time is the part that has to be
seen: once Fire is home it looks as if he will hold the bridge for everyone, but the cell wants him in
his seat in the east, so when the stone comes out nobody is home and the swimmer has to go back.

## Likely failures and how players recover

`recovery.mjs` plays each of these and wins with nobody dead.

- **Earth pushes the stone to the edge first, expecting a bridge.** The east gate is shut and nothing
  happens; the stone waits at the gate. That is the first clue: somebody has to be on the deck from home.
- **Water steps off the deck before Fire is across.** The deck folds back to its hinge and the gate shuts
  in front of him. She walks back out; it grows under her again.
- **Fire stays home on the deck "to hold the bridge for everyone".** The cell stays shut with Water
  waiting at it. He walks out (free from home), drops into his crawl and sits down. This is the main
  wrong plan.
- **Fire leaves his seat with the stone still in the doorway.** The cell door comes down on the stone or
  on Earth behind it. He sits down again and it opens.
- **Earth takes the stone across without waiting for Fire.** Fire is left in the east with the deck empty.
  Water, already home, walks back out onto the deck and he crosses.
- **Earth (or Fire) drops into the wrong crawl.** Each crawl starts on a dry ledge, so they land safely and
  jump back up through the trapdoor. Walking on into the other element's liquid is the only way to die
  there, and it is visibly water or lava.
- The stone cannot be lost. It cannot fall into the pit (the east gate is shut whenever the deck is
  empty, and from home the deck grows under it), and it cannot overshoot the scale (the scale lies at the
  foot of a one-tile step it cannot be pushed up). Earth can push it either way along the hall.

## Shortcuts that were closed

All three are scripts in `solution.mjs` under `shortcuts`, and `check` fails if one finishes the level.

- **Water ferries Fire home on her head.** When she drops through the trapdoor ledge, the ledge keeps
  her rider: Fire is left upstairs in front of the shut east gate. The crawl is one tile high anyway.
- **Fire holds the bridge from home and Water fetches the stone.** The cell needs Fire in his seat as
  well as the torch, so it never opens.
- **Earth stands on the scale and Water props the exit gate with her head.** The gate is in a tunnel one
  tile high: nobody fits behind the one it rests on, so Earth is shut out.
- Jumping the pit: it is four tiles wide, and the east gate reaches the roof and is shut whenever nobody
  is on the deck. A body cannot fall off the deck either: its plates fill the air above it up to the roof.
- Lava as a ceiling: an earlier draft put Fire's seat on a ledge over the hall, and a hop underneath it
  touched the lava. The seat is now under the floor at the end of his own crawl, with rock overhead.

Answers to `check`'s notes:

- `? door "eg" can be held open`: whoever it rests on is standing at the edge of an empty pit, so
  anyone following them falls in. It skips nothing.
- `? door "cell" can be held open`: a prop could let Fire leave his seat early, but it gains nothing.
  Nobody is home either way, so Water still swims. If Earth props it, he is on the wrong side of the
  stone to push it out.
- `? door "g" can be held open`: proven shut by the third shortcut (one-tile tunnel).
- `! can jump over door "eg" from the left`: a false positive. "From the left" is standing on the deck,
  which opens the gate itself. The deck plates sit right beside the gate, and the column above the gate
  is rock to the top of the map.

## Length

27.5 s, under the 30 s mark. The second swim is the phase beyond the core idea that the level was
designed for, and it stays. Before it, the first build ran 24.7 s. It had one more twist I tried: a
second cell door wired *inverted* to the deck plates, so the deck shut the cell and the holder had to
stay off the bridge while the stone came out. Once Fire's seat forced the second swim, nobody is ever
on the deck while the cell is open, so that door changed nothing and was removed. A third swim, made
by giving Fire one more job in the east, would only repeat the second phase's deduction with more
crawling. That is padding, so the level stops here.

## Kinship with the campaign

Nearest: **Floodgate** and **Relay** (`l60_relay`), where a bridge exists only while somebody holds it,
and **Ore Run**, a stone on the wrong side of the river. In those, the bridge is held by a partner at a
switch somewhere else, and anyone may use it from either side. Here nobody holds a switch: the bridge
holds itself under whoever is on it. What matters is which side you walk out from. It can be laid only
from home, so the question is never "who holds the plate" but "who is home". The only answer, every
time nobody is, is the one player whose liquid floods the road under the floor.

Novelty: `PASS (invented)` on `swimmer-lays-the-bridge-home`. The tool flags the core tag as close to
Drawbridge (a bridge eaten back from its far end by a heavy load past a mark) and Anchorage (a rope
bridge held by a seat on the far bank, which is also a lift). Neither has a bridge that only grows
from one bank, nor a player whose element is the only way home to lay it.

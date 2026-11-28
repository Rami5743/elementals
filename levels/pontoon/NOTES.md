# Pontoon

**Introduces:** a float moves only for whoever can stand in the liquid beside it. A crate or a
stone in a one-tile canal floats, and nobody can hop or climb past it, so it is pushed only by
somebody standing on the tile next to it. In the lava dock only Fire stands there, in thawed water
only Water, and on ice anybody. The stone moves for Earth alone, and so only on ice, and the ice
lasts only while Water is away on the freeze pad beyond the upper gate. Who can move a float, and
which way, is set by the liquid under the tile beside it, not by the float.

Fire + Water + Earth, motor challenge **off**: nothing is timed, every hop is a one-tile gap, and
the ice lasts exactly as long as Water stands on the pad.

## The map

- **The upper hall** (floor row 17) runs the width of the level. The **gate** (x24) splits it into
  a west half, where everybody starts, and an east half. The east half has the **freeze pad**
  (x29), and behind the **exit door** (x33) the three exits. Each door has a tile of sludge under
  it, so nobody can stand in a doorway and hold it up.
- **The canal** (body row 18, a tunnel one tile high) runs under the west half and on under the
  gate. Its west end is the **lava dock** (x1–6), its east end is water (x7–28), and the water is
  one pool frozen by the pad (it thaws two seconds after Water steps off). One-way **hatches** in
  the hall floor drop into it and can be jumped back up through: x1 over the dock, x9 and, east of
  the gate, x27. Nothing else goes between the hall and the canal.
- **The crate** starts in the lava dock (x2), the **stone** in the water east of the hatches (x21).
- **The key** (a plate on x7, the first water tile) opens the gate. Fire's lava ends one tile
  short of it, so in the thaw only a float, or Water, can be on it.
- **The sluice** (a door in the canal at x11) is shut whenever anything is on the key or on the
  **apron** (plates x8–10). So the stone can never come west while the crate is on the key or near
  it, and nobody who drops in at x9 can get east of the sluice, which is the only way anyone could
  ever be west of the stone.
- **The berth** (a heavy plate over x6–10) opens the exit door and the gate. The stone holds it
  anywhere past the sluice; Earth on the ice holds it too, but only while standing there.

## The intended solution

1. **Fire** drops into the lava dock at x1, behind the crate, and floats it east until Fire reaches
   the end of the lava. The crate is now on the key: **the gate opens** and the sluice shuts. Fire
   climbs back out at x1 and stays in the west half.
2. **Water** and **Earth** go east through the gate. Water wades its own water for the gem at the
   canal's end (x27 hatch), then stands on the **freeze pad**: the canal freezes. Earth waits on
   the east hatch, x27.
3. **Fire** drops in at x9 onto the ice, east of the crate, and pushes it west off the key and on
   into the lava (only Fire can follow it there). **The gate shuts**, with Fire on the wrong side of
   it, and the sluice opens. Fire climbs out at x9.
4. **Earth** drops in at x27, east of the stone, and pushes it west along the ice, through the
   sluice, onto the berth where the crate sat. **The exit door opens, and so does the gate**: the
   stone has taken over the crate's job.
5. Earth climbs out at x9. Water steps off the pad and goes home; Fire and Earth follow through
   the gate and the exit door.

## Why each player is needed

- **Fire** is the only one who can stand in the lava, so it is the only one who can get behind
  the crate to float it out (step 1), and the only one who can push it fully off the key (step 3).
  Anybody else on the ice can push it only as far as the lava's edge, still overlapping the key.
- **Water** is the only one who can stand on the freeze pad, and the pad is east of the gate. The
  ice is the only floor Fire and Earth have in the canal.
- **Earth** is the only one who can move the stone, and the stone is the only thing heavy enough
  for the berth that Earth does not have to stand on itself.

## The insight

The crate that opens the gate is in the stone's way, and the only one who can clear it is the one
player who has to stay behind. So Fire undoes its own first move, shutting the gate on itself,
trusting the stone to take the crate's place on the plate and open the gate again. And the order
is forced by who stands where: Earth must be east of the stone, so it must cross while the crate
holds the gate; Water must be on the pad before anybody can stand on the water; and the crate can
only come off the key once both of them have gone through.

## Likely failures and how players recover

- **Earth pushes the stone first.** The sluice is shut while the crate is on the key, and the
  stone stops against it. Nothing is lost: clear the crate, then push again.
- **Everybody crosses together.** Then nobody is west of the crate to clear it. The crate still
  holds the gate, so Fire just walks back.
- **Earth clears the crate itself** (staying west while the others cross). Earth can only push
  it to the lava's edge, but that is off the key: the gate shuts with Earth west of the stone, and
  the stone can only be pushed from the east. Fire recovers it by floating the crate back onto the
  key from the dock.
- **Water clears the crate in the thaw.** Water can push it off the key from its own water, but
  then Water is shut in the west half, away from the pad, and there is no ice. Again Fire floats
  the crate back.
- **Water leaves the pad while somebody is on the canal.** The ice lasts two seconds, so they
  climb out or die and the level restarts. The pad is a held switch: stay on it until everyone is
  out.
- **The one jam.** If Fire, on the ice, goes back into the dock and floats the crate east past the
  key until it rests against the shut sluice, nobody can ever get east of it again. The only tile
  beside it is the door. It takes a deliberate push the wrong way, through a key that visibly
  holds the gate, so the level accepts it and the last hint warns about it. Restart if it
  happens. Every other order of moves can be recovered.

## Shortcuts that were closed

All are scripted in `solution.mjs` and fail in `check`:

- **Water holds the key and Earth holds the gate up for it.** Water can stand on the key in its
  own water, but the gate has sludge under it: whoever stands in the gateway dies.
- **Earth pushes the stone without the crate being cleared.** The sluice is shut while the crate
  is on the key; the stone stops at x12.
- **Earth stays west and clears the crate itself.** The gate shuts, and Earth can never get east
  of the stone.
- **Water clears the crate in the thaw.** Water is shut in the west half and nobody makes ice.
- **Earth holds the berth with its own weight.** The exit door opens while Earth stands there,
  and shuts when Earth leaves for its own exit.
- Also closed by construction: both doors reach the ceiling; the canal is one tile high, so nobody
  hops past a float or rides a head through it; nobody stands on the lava's last tile and reaches
  the key (Fire's lava ends at x6); the stone can never be pushed east into the canal's dead end,
  because nobody can be west of it.

## Kinship with the campaign

The nearest campaign levels are **Floodgate** (a frozen tunnel and a bridge somebody holds) and
**Undercurrent** (Fire and Water carry each other through their pools). Both use a liquid as a road
for its own element. Here the liquid decides who may move the *objects* in it, and freezing the
pool hands the stone to Earth. The crate is ferried by Fire out of the lava, cleared again by Fire,
and replaced by the stone, so the canal is a sokoban whose rules change with the ice. In this repo,
**Stone Causeway** floats a boulder as a floor and **Passing Permit** runs a stone single file, but
in neither does the liquid choose who may push.

# Die Press (`die_press`) — Fire + Water + Earth + Air

**Introduces:** a cascade of presses down a stack of storeys, where every stamp costs a player. The stone
goes down only when a one-tile door shuts on it and pushes it through the grating it lies on; each press
is held open by a keeper on its own storey, so the stamp is the keeper *letting go*, and the keeper can
never follow it. Three storeys, three stamps, three keepers left behind, and one pusher: the whole party.

## The intended solution

The map is four storeys. On the top storey (T), Earth, the stone, Water and Air start in a crawlway one
tile high that ends at press 1, over a grating at the east end; Fire starts in the hall beside it, with
the plate `p1` that holds press 1 open. The hall and the crawlway do not meet: the hall reaches the press
column only by a high passage over the crawlway, three tiles above the grating, which nobody but Air can
jump up to from below. Below it the middle crawlway (M) runs west to press 2,
with a pocket in its roof halfway along where a draught carries Air up to the turbine that holds press 2
open. Below that the lower crawlway (B) runs east to press 3, whose plate `p3` is at the far west end. At
the bottom is the vault (V): the anvil (a heavy plate) against its east wall, and the exit room behind a
door at its west end. The anvil holds all three presses and the exit-room door open.

1. **Fire** stands on `p1`: press 1 opens.
2. **Air** drops through press 1's grating into M, crawls west to the pocket and jumps up into the
   draught, where it hovers against the turbine: press 2 opens.
3. **Water** drops through press 1 too, crawls the length of M and drops through press 2 into B, then
   walks to `p3` at the west end: press 3 opens.
4. **Earth** pushes the stone east along the T crawlway onto press 1's grating and steps back a tile
   (anyone overlapping the press column holds the press up like a doorstop).
5. **Fire steps off `p1`.** Press 1 shuts on the stone and stamps it through into M.
6. Fire steps back on; press 1 opens; **Earth drops after the stone**, landing on it.
7. Earth steps off east and pushes the stone the whole length of M, under Air in its pocket, onto
   press 2's grating, and steps clear.
8. **Air steps out of the draught**: press 2 stamps the stone into B. Air jumps back in; Earth drops.
9. Earth steps off west and pushes the stone the length of B onto press 3's grating, and steps clear.
10. **Water steps off `p3`**: the stone is stamped into the vault. Water steps back; Earth drops.
11. Earth pushes the stone east onto the anvil. Every press opens and stays open, and so does the exit
    room. Earth walks home; Water comes down press 3; Air comes down press 2 and press 3; Fire, last,
    climbs the step in the hall, takes the high passage to the press column and comes down all three.

The recorded solution takes 64.5 s.

## Why each player is necessary

- **Earth** is the only one who can push the stone, and it has to be pushed on every storey.
- **Three keepers** are needed because a keeper is stranded on the storey of the press they hold: while
  they hold it nobody else is needed there, but the moment they let go the press is shut, and it is
  shut until somebody presses again. Nobody can hold a press and stand on its grating, and a press
  shuts in 8 ticks, far faster than anyone can reach it from its switch. So the top keeper cannot become
  the middle keeper, and so on: three stamps take three different players.
- **Air** is the only one who can hold the middle press (a turbine, which only Air turns), so Air must
  be the middle keeper; Fire and Water can swap between the top and bottom presses.
- `check` confirms the level cannot be finished with any one of the four standing idle.

## The insight

A door is something you open, and every plate in the level opens one. But the presses do their work by
**closing**: the useful move is to step *off* your plate. And everyone who makes that move is left
behind, so the party has to be spent from the bottom up: the keepers of the lower presses go down
first, through the upper presses, while those are still being held, and the stone goes last of all,
with Earth behind it. Only the stone, home on the anvil, brings the stranded keepers down again.

## Likely failures and how players recover

- **Earth tries to go ahead to catch the stone below.** He cannot: the stone's runs are crawlways one
  tile high, and a boulder in a one-tile corridor is a wall nobody passes, so Earth is always behind the
  stone and the gratings are always in front of it. Nothing is lost.
- **Earth pushes the stone onto the grating and stays beside it.** If he overlaps the press column by
  even a pixel, the press rests on him and the stone does not go. He steps back and the keeper tries
  again.
- **Earth holds the top door for everybody.** He cannot: he starts in the crawlway behind the stone,
  which does not connect to the hall, and the high passage is three tiles above the grating (Earth
  jumps 2.4). So `p1` is only ever held by a light player, and while anybody holds it, that somebody is
  still upstairs: the party can never all go down and leave the stone without a keeper.
- **The bottom keeper is not down when the stone reaches M.** The stone corks the M crawlway, so Water
  cannot get past it to press 2. She waits: once the stone has been stamped into B, Air opens press 2
  again and she drops through before Earth does. Only time is lost.
- **Air steps out of the draught too early.** The middle press shuts on nothing; Air jumps back in.

## Shortcuts that were closed

- **Earth stands on the anvil himself** instead of fetching the stone, so that everybody else comes
  home. The anvil also opens the exit-room door, which is the whole width of the vault away from it:
  when Earth steps off, it shuts in a third of a second and he is locked out. Scripted as *Earth stands
  on the anvil instead of the stone*: it fails with Earth stopped at the door.
- **Earth goes ahead of the stone** to wait for it below. The crawlways make the stone a cork; scripted
  as *Earth goes ahead of the stone to catch it below*, it fails with Earth stuck behind the stone.
- **A keeper taps the switch and runs for the press.** Air touching the turbine and running for press 2
  arrives long after it has shut (eight tiles against eight ticks). Scripted as *Air taps the turbine and
  runs for the middle press*: Air waits at a shut press until the run ends. The plates are 17 and 35
  tiles from their presses, so the same holds for Fire and Water.
- **The stone as a keeper.** Earth can never get to the far side of the stone in a crawlway, so he can
  never push it back onto a plate; and the turbine answers only to Air.
- **Earth climbs to the hall** after the first stamp, to keep the top plate himself while Fire goes
  down. The press column is three tiles high below the passage; scripted as *Earth climbs to the hall
  to keep the top plate*, Earth falls back into the crawlway.
- **Riding the stone through a press.** A body on the stone holds the press up, so it never stamps.
- Nothing lets anyone go down except an open press, and every press is held by somebody who stays.

## Kinship with the campaign

The nearest campaign level is **Portcullis** (each plate is far from its gate, and somebody has to keep
the gate from shutting). Here the gate is the machine itself and *shutting* it is the point: the keeper
keeps it open only so that people can go through, and lets it shut to move the stone. Among this repo's
levels, **Grate Register** and **Quartet Imprint** also stamp a stone through a grating with a press, as
an erase step in a memory; here the press is the only way down, it is used three times in series, and
each use strands the player who worked it.

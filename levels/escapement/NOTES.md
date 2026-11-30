# Escapement — notes

**Introduces:** a train of stones that no gate can cut. Stones on a belt run nose to tail, and a
gate shut on a moving train rests on the stone under it and lets the whole train through. The only
knife is the seam between two belts: shut the gate one stone past the seam, run the train into it,
then turn the near belt back, and exactly one stone stays behind in the pocket.

Group: Fire + Water. Motor challenge: **off**. Every machine is held by a lever, the belts move the
stones at their own pace, and no jump in the intended route matters.

## The layout

- **The track** (rows 19-20, x = 2-37) is a sealed tunnel nobody can enter, with three stones in
  it. Its floor is two reversible belts meeting at a **seam** at x = 20: the **west belt** (x 2-19,
  runs west; the west lever turns it east) and the **east belt** (x 20-37, runs east; the east
  lever turns it west). Stones are boulders, and there is no Earth, so only the belts move them.
- **The gate** is a one-tile door in the tunnel at x = 21, exactly one stone past the seam. The cell
  between the seam and the gate (x = 20) is **the pocket**.
- **Three bays**, each with a heavy plate: the **west bay** (x = 2, against the west wall), the
  **pocket** (x = 20) and the **east bay** (x = 37, against the east wall). Only a stone holds a
  heavy plate here.
- **The hall** above (rows 14-16), from west to east: Fire's home (exit at x = 2) behind a door at
  x = 5; Fire's room with the **west lever** (x = 9); a one-tile-high crawl over **lava** (x 12-14,
  Fire's gem); the **airlock** door (x = 15), shut while the pocket is full; the middle room with the
  **gate lever** (x = 21, right above the gate); a one-tile-high crawl through **water** (x 26-28,
  Water's gem); Water's room with the **east lever** (x = 31); Water's home (exit at x = 37) behind a
  door at x = 34.
- Both home doors need all three bay plates at once (`required: 3`), and latch: one stone in each
  bay. Three stones, three bays, so that means exactly one each.
- Start: all three stones in the east bay, both belts running outward (west belt west, east belt
  east), the gate open.

## The intended solution

1. **Water** crawls through the water (gem) to the east lever and turns the east belt west. All three
   stones leave the east bay and run the whole track to the west bay. This is the backwards step:
   one of them is wanted in the east bay, but the gate only cuts trains heading east, so they all
   have to go west first.
2. **Water** turns the east belt back east (otherwise nothing ever stays east of the seam), crawls
   back to the middle room and **shuts the gate**.
3. **Fire**, who crawled through the lava (gem) to the west lever at the start, turns the west belt
   east. The train runs east, the lead stone crosses the seam onto the east belt and stops against
   the gate. The pocket is full, so **the airlock shuts with Fire behind it**.
4. **Fire** turns the west belt back west. The two stones still on the west belt go home; the one
   over the seam is held against the gate by the east belt. Cut.
5. **Water** opens the gate. The pocket stone runs to the east bay, the pocket empties and the
   airlock opens again.
6. **Water** shuts the gate again.
7. **Fire** turns the west belt east: the two remaining stones run east, the first into the pocket.
8. **Fire** turns the west belt west: the second goes home to the west bay.
9. One stone in each bay: both home doors open (and latch). Fire walks home in the west, Water
   through the water to her home in the east.

The recorded solution takes 37.4 s; par is 100 s.

## Each player's role

- **Fire** works the west belt. The lava crawl keeps Water out of his room, and while the pocket is
  full the airlock keeps him in it.
- **Water** works the east belt and the gate. The water crawl keeps Fire out of her room; the gate
  lever is in the shared middle room, but Fire is behind the shut airlock every time it has to move
  during a cut.

## Why each player is needed

- Only Fire reaches the west lever (one-tile roof over lava, so Water cannot jump it; she dies in
  it). Only Water reaches the east lever (the same over water). Every stone starts in the east bay,
  so nothing happens until Water turns the east belt, and nothing ever reaches the pocket without
  Fire.
- **A cut needs two hands on two sides of a shut door.** Turning the west belt back has to happen
  after the pocket fills, from the west lever, and the full pocket shuts the airlock between the
  west lever and the gate lever. So the gate has to be opened by someone who is already outside.
  Fire alone can shut the gate, run the train in and pull it back, and then he is stuck at his lever
  until somebody opens the gate (the shortcut "Fire cuts the train alone" proves it).

## The insight

**A gate cannot cut a train; only the seam can.** The obvious plan, shutting the gate as the
middle of the train passes under it, does nothing: the gate rests on the stone, the belt carries the
stone on out from under it, and the whole train runs through. What cuts is the seam: stop the train
against the shut gate, and turn the belt *behind* it. Only the stone already over the seam stays.

Two consequences make the order:

- Stones cross the seam **one at a time only eastward** (the way the gate faces). Westward they can
  only go all together. So the single stone wanted in the east bay has to be got there by first
  sending all three west and then cutting one back east.
- **The east bay before the pocket.** A stone left in the pocket is in the way of every other stone
  heading east, so the pocket is filled last, by the last cut, and is never opened again.

## Likely failures and how players recover

Every machine is a lever and the stones go wherever the belts take them, so every layout can be
undone: with the gate open and both belts turned west, all three stones go back to the west bay.
Water can always reach the gate and the east lever, and the pocket can always be emptied by
opening the gate (or by turning the east belt west), which reopens the airlock. Nothing can be
lost and no door traps anybody for good. The two home doors latch, so a player who has gone home
cannot be shut in by a later change.

- **Shutting the gate on the moving train.** The whole train runs through to the east bay. Water
  turns the east belt west and the stones come back: costs a full trip of the track.
- **Running the train with the gate open.** Same: all three end up in the east bay again.
- **Forgetting to turn the east belt back** before the cut. With both belts running inward, the
  train meets itself at the seam and piles up there; nothing is cut. The pile fills the pocket and
  shuts the airlock with Fire inside, but Water turns the east belt back east (or opens the gate),
  and the stones sort themselves out.
- **Filling the pocket first and keeping it.** Then no other stone can get east. Water opens the
  gate, which is the release step anyway, and the plan is back on track.
- **Cutting with the gate two stones out** cannot happen (the gate is fixed), but a player who flips
  the west belt back while a train is crossing the seam can leave a stone straddling it, held by
  both belts. Turning either belt to agree with the other frees it.
- **Both players in the middle room when the pocket fills** cannot happen: the pocket fills only
  from the west lever, so Fire is in his room whenever it does.

## Shortcuts that were closed

- **Water jumps the lava to the west lever.** The crawl over the lava has a roof one tile up, so
  nobody jumps in it. Proven by the shortcut script (Water dies in the lava).
- **Fire cuts the train alone.** He can shut the gate and run the train in, but the full pocket
  shuts the airlock between the west lever and the gate lever. Proven by the shortcut script (Fire
  cannot get back to the gate lever).
- **The gate cuts the train.** A script shuts the gate exactly when a stone is under it: the gate
  rests on the stone and the whole train runs through, so the bays never read one each.
- **Body as a doorstop on the airlock.** Fire would have to stand in the airlock doorway when the
  pocket fills, but the pocket fills only after he turns the west lever, six tiles away, and the
  door is shut 24 ticks after the stone arrives.
- **A cut without the gate, by timing.** Flipping the west belt back at the exact moment the lead
  stone is over the seam leaves it on the east belt, and with the gate open it runs on to the east
  bay. The window is about 8 ticks (0.13 s), with the lever eleven tiles from the seam, and a miss
  leaves a stone stuck on the seam, which costs only a belt flip. This is the same idea (the seam
  is the knife) done by reflex instead of with the gate. It saves Water one trip to the gate but
  does not remove her: she still has to send the stones west and shut the gate for the last cut.
  Left in on purpose, and noted here for the reviewer.
- Every hall door reaches the ceiling, and there is nothing to stand on in front of any of them.

## Kinship with the campaign

The nearest campaign level is **Furnace Line** (a belt carries the boulder to the furnace), and in
this repo **Conveyor** (a boulder in a group with no Earth, moved only by a belt) and **Confluence
Switch** (reversible belts meeting at a seam that gather or keep a single token). None of them has
more than one stone on a belt, so none has a train: here the puzzle is the count, and the discovery
is that a gate is not a knife. Confluence Switch's seam gathers or keeps one token; Escapement's seam
is the only place a train of three can be divided, and only one stone deep.

# Thin Ice

**Introduces:** the ice that holds only while the way off it is shut. Each pool's freeze pad and
the door off its far shore stand in the same nook, wired inverted. Water can freeze the pool, but
while she stands there to keep it frozen the door at the far shore is shut, so she can never hold a
crossing open for anybody. The party walks out onto the ice and queues at the shut door. Then Water
steps aside off the pad, the door opens, and the ice starts to thaw under the queue.

The whole level is a corridor one tile high: nobody can jump in it and nobody can pass anybody.
The only places to get out of the line are **nooks**, one-tile alcoves above it with a wooden floor
in the line itself. A player who jumps up into one stands above the line while the others walk
underneath. From west to east:

- **Start**: Fire, Water, Air, Earth, in that order from the front.
- **Pad nook 1**: Water's freeze pad for pool 1, plus a plate wired inverted to shore door 1.
- **Pool 1**: six tiles of water. Only Water can stand on it unless it is frozen. It stays frozen
  190 ticks (3.2 s) after Water leaves the pad.
- **Shore door 1**, two tiles wide, open whenever nobody is in pad nook 1. Beyond it is one free
  tile and then a block of **ice** filling the corridor.
- **Nook D** and **nook E**: plain nooks.
- **Pad nook 2**, **pool 2** (six tiles, 190 ticks) and **shore door 2**: the same machine again.
- **Turbine nook**: the vault gate opens while Air stands in it.
- **The gate**, two tiles wide, then a shaft down into the **vault**, where the exits are and a
  **heavy plate** that also opens the gate.

## The intended solution

1. **Water to the front.** Fire is at the front, but only Water can freeze the pool, and nobody can
   stand ahead of her on the pool while it is still water. So Fire walks to pad nook 1 and steps
   up into it. Water walks underneath and **out onto the pool**, which is her own liquid and
   the one place she can step out of the line ahead of everybody. Fire drops back down and steps
   back. Water returns and climbs into the pad nook.
2. **Out onto the ice.** Pool 1 freezes and shore door 1 shuts. Fire walks to the head of the ice
   against the shut door, with Air behind it and Earth behind Air. Fire has to be first: the ice
   block is just past the door.
3. **Let go.** Water drops out of the nook. The door opens and the thaw starts. Fire steps through
   and melts the ice block (a third of a second of contact). Air and Earth follow it off the pool
   before the thaw.
4. **Water to the front again.** Water dropped back into the line west of the pool, so she is now
   **last**, and she has to lead again at pad nook 2. Fire steps up into nook E, Air walks under
   it to pad nook 2 and steps up there, and Earth steps up into nook D. Water walks across the
   thawed pool and under all three nooks, out onto pool 2. Air drops back down and steps back,
   and Water climbs into pad nook 2.
5. **The second ice.** Pool 2 freezes and shore door 2 shuts. This time **Air** leads out to the
   door, then Fire, then Earth. Water lets go, the door opens, and Air steps straight up into the
   turbine nook. The gate opens and Fire and Earth walk under Air, through the gate and down the
   shaft before the thaw.
6. **Holding the gate for Air.** Earth stands on the heavy plate in the vault, which holds the gate
   open, so Air can come down out of the turbine nook and walk through. Water walks across the
   thawed pool and follows. Earth steps off into its exit last.

The recorded solution takes 31 s; par is 90 s.

## Why each player is needed

- **Water** is the only one who can freeze a pool, and the only one who can stand on one that is
  not frozen. That second fact is what lets her get ahead of the queue at all.
- **Fire** is the only one who can melt the ice block that fills the corridor past the first shore,
  and it has to do it inside the thaw while the others wait behind it on the ice.
- **Air** is the only one who can work the turbine that opens the gate. Air can't hold the gate and
  go through it, though: the turbine has no timer, so the gate starts shutting the moment Air
  steps off.
- **Earth** is the only body heavy enough for the plate in the vault, the one thing that holds the
  gate from the far side, so Earth's weight is what lets Air leave the turbine.

## The insight

**You cannot hold the ice for them.** Every instinct says Water should stand on the pad while the
others cross, and that is exactly what the level forbids: while she stands there, the way off the
ice is shut. The crossing comes in two halves. First everyone walks onto the ice while it is safe
and the door is shut. Then she lets go: the door opens, the ice starts to go, and the queue has to
already be standing in the right order, because nobody can change places on the ice.

The second insight is about the queue. Whoever holds the pad drops back into the line behind
everybody, so after each crossing Water is last. Yet she must be first at the next pad. Getting her
from the back to the front takes every nook in the stretch, plus the trick from the start: her own
pool is the one place in the corridor where she can stand ahead of everybody.

Steps that depend on each other (8 or more): Fire aside, Water onto the pool, Fire back, Water on
the pad, the queue onto the ice in Fire–Air–Earth order, the release, the melt, three people aside,
Water onto pool 2, Air back, Water on pad 2, the queue in Air-first order, the release, Air on the
turbine, Earth on the weighbridge, Air out. The map changes state four times (pool 1 frozen with
its door shut, then open with the ice block gone, then pool 2 the same, then the gate held by
weight rather than wind). The two mechanisms are the freeze-and-door nook and the order of the
queue: the nook decides **when** you may cross, the queue decides **who** arrives first, and each
crossing needs a different leader. The interlock is that holding the pad costs Water her place.
The counter-intuitive steps are letting go of the freeze while friends stand on the ice, and Fire,
who is at the front, stepping aside at the very start. The one resource with several claims is the
thaw: three people and Fire's melt all have to fit inside it.

## Likely failures and how players recover

- **Holding the freeze while the others cross.** They walk out onto the ice and find the far door
  shut. Nothing is lost: this is the first half of the right answer, and the level teaches it
  just by being tried.
- **Freezing, letting go at once and crossing from the bank.** The thaw is too short for that.
  Proved by a shortcut script: Water steps out of the nook, so she is first in line and leads,
  Fire runs to the ice block behind her, and Earth, last, is still a tile short of the shore when
  the ice goes. Whoever drowns respawns. The ice block is melted for good, but nothing needs it
  again. Water can always walk back to the pad and freeze the pool again.
- **The wrong leader on the ice.** If Air leads at pool 1, it stands against the ice block with
  Fire stuck behind it. If Fire leads at pool 2, it stands under the turbine nook where Air needs
  to be. Either way the queue can't fix itself on the ice. It costs a crossing: Water freezes
  again (the shore door shuts, and a wide door shoves anyone standing in it out onto the far
  shore), lets go, and the party walks back across the frozen pool to the nooks to reorder.
- **Water at the back at pad nook 2.** She can't get there. Somebody has to stand in the pad nook
  itself, let her by onto her pool and step back, exactly as at the start.
- **Air leaves the turbine before Earth is on the plate.** The gate shuts. Air steps back into
  the nook and the gate opens again.

## Shortcuts that were closed

- **A body in the doorway.** Measured: a one-tile door comes to rest on whoever stands in it and
  holds itself open, and somebody short enough slips through behind. That would let Water hold
  the freeze for ever while the queue passes one doorstop after another, and let Air get through
  the gate without Earth's weight. Every door here is two tiles wide and one high, and a wide door
  closing shoves whoever is in it out of its far end and shuts fully. The script *Earth stands in
  the gate instead of on the weighbridge* fails: Air cannot get past x 34.7.
- **Crossing from the bank inside the thaw.** The pools are six tiles long and the thaw is 190
  ticks. Queued on the ice, the last player is off with 80 to 100 ticks to spare. From the bank,
  the script *Water lets go at once and everyone crosses the first pool from the bank* drowns
  Earth.
- **Jumping, hopping and standing on heads** are impossible: the roof is one tile above the floor
  everywhere except the nook columns. A nook is one tile wide, so whoever jumps into it can only
  come back down where they went up.
- **Freezing the pool without shutting the door.** The pad and the plate are the same tile of the
  same nook, so whoever stands on one stands on both.
- **Air holding the gate on a timer.** The turbine has no duration: the gate is open only while
  Air is in the nook.

## Kinship with the campaign

The nearest campaign level is **Interlock** (four airlocks, each switch in somebody else's hands).
Thin Ice has one airlock idea, turned round. The switch that opens the way is in the hands of the
one player who doesn't need the way, and the act of holding it is what shuts it. In this repo,
**Single File** shares the one-high corridor and the rule that the gate-opener can't go through,
but its gate is held by an object. Here nothing can hold a crossing at all: the freeze is
deliberately unholdable, and the puzzle is getting the queue into the right order before the thaw.
**Cataract** and **Finale** use a timed freeze as a plain countdown. Here the countdown can't be
avoided, because the only way to keep the ice is to keep the far door shut. What I tried to invent
first was Fire's ice as a one-pass ticket. That fact is real: a running pass costs a one-tile block
17 of the 20 ticks that melt it. But any level built on it could be lost for good by a single
hesitation on the ice, so it was dropped.

## Gems

The gems sit on the path each player already walks, added after the level was built: the level was
first published without them, which left the third star — take every gem — out of reach. A later
level in this shape should earn them with a small detour instead.

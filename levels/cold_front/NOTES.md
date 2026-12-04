# Cold Front — notes

**Introduces:** a frost pad and a wind switch on one tile. Whoever stands on it stills the gale;
only Water standing on it also freezes the pool at the gale's foot. So the person on the tile
decides whose landing is safe, and the last one upstairs has no way down the shaft at all.

Fire + Water + Air, motor off. Solve 35.5 s (par 120 s). One gem each.

## The map

- **Hall** (rows 15–18, floor 19). Everybody starts here.
- **Main gale** (x 24, one tile wide, strength 2.7). It is the only way between the hall and
  the **loft** (rows 4–7, floor 8). Its foot is the far end of a water pool (x 16–24, row 19)
  under a tunnel one tile high, so nobody can jump over the pool or into the shaft. The gale is
  wired **inverted** to the plate at x 17 in the loft. A freeze pad for that pool lies on the
  same tile. That tile is "the loft pad".
- **Forge** (loft, right): a door at x 28, a lava tunnel one tile high, and the lever at x 37.
  The lever opens the exit room. The forge door is held open by the **hall pad**.
- **Mist tunnel** (loft, left), one tile high, then a hole down to the hall. Only Air gets
  through, and it only goes down.
- **Exit gale** (x 3, one tile wide) up to the exit room. Its foot is a second pool (x 3–6), also
  under a one-tile tunnel. Its switch is the **hall pad** at x 14: another plate (wired inverted
  to this gale, and also to the forge door) on the same tile as the second pool's freeze pad.

So on either pad: anybody there means still air; Water there also means ice. When Water steps
off, the wind blows at once but the ice lasts 300 ticks. That thaw lag is the only time there is
ice and wind together.

## The intended solution

1. **Water goes up first, alone.** The pad is empty, so the gale blows, and the pool is water,
   which she can wade. She rides up and steps straight onto the loft pad: the pool freezes and
   the wind stops.
2. Fire walks across the ice to the foot. Water steps off. The gale blows over the ice that is
   still there, and Fire rides up and steers right, toward the forge.
3. **Air holds the hall pad.** That opens the forge door up in the loft. Fire goes through the
   lava, throws the lever (the exit room opens) and comes back out. Air must stay on the pad
   until Fire is out, or the forge shuts on him. (It reopens when anyone steps back on.)
4. Water steps back onto the loft pad (ice, still air). Air walks across the ice to the foot.
   Water steps off and Air rides up. **Air has no errand up here.** It comes up only to be the
   last one in the loft.
5. Water steps back onto the loft pad. **Fire comes down**: still air, and ice to land on. He
   walks out through the tunnel. Only Water can hold the pad for this.
6. **Air takes the pad from Water.** The air stays still but the pool gets no new ice. That is
   fine for Water, who drops into her own pool and wades out.
7. Air steps off and leaves through its own mist and down the hole. It is the only player who
   can leave the loft with nobody on the pad.
8. In the hall, Water stands on the hall pad (ice at the exit gale's foot, still air). Fire walks
   to the foot. Water steps off and Fire rides into the exit room. Water steps back on, Air walks
   to the foot, and Water steps off again. Then Water wades in and rides last, alone. Here
   the pad is *below* the gale, so Water is last on the way up and needs nobody.

## Why each player is needed

- **Water** is the only one who makes ice. Without ice Fire and Air can neither reach either
  gale's foot nor land at the bottom of the main shaft. She is also the only one who can come
  down onto an unfrozen pool, so she is the one who can be relieved by a pad-holder who makes no
  ice.
- **Fire** is the only one who can wade the lava to the lever that opens the exit room.
- **Air** holds the hall pad for the forge, and it is the only one who can leave the loft
  without anybody on the loft pad (the mist tunnel). Without Air, whoever stays up last is
  stranded: if Fire holds the pad for Water, nobody can hold it for Fire. If Water stays
  up, nobody can come down to hold the hall pad for the exit gale.

## The insight

The pad does two things and only Water gets both. So the order down is forced and not visible on
the map. Fire must come down while Water is still up there (he needs ice). Water must come down
while somebody else is still up there (she needs still air). That somebody must have another way
out. The only one with another way out is Air, so Air must climb a shaft it has no business in,
just to be the last to leave.

Counter-intuitive steps: Air goes up for nothing but to come down again. Water steps *off* the
pad to let people up, not on. The hall pad, which looks like the end-game switch for the exit
gale, is needed at the start as the forge key.

**Interlock**: in step 3 the forge door is held from the hall. The moment Air leaves the hall pad
to come up (it must, step 4), the forge shuts. So Fire has to be back out *before* Air can be
brought up, and Air's climb costs the forge. In step 4, when Water steps off to let Air ride, the
ice starts to thaw under the shaft. Each step off the loft pad gives up the ice for whoever
needs it next.

## Likely failures and how players recover

- **Fire and Air go first.** The pool is water, so whoever tries drowns (hint 1 says only Water
  makes ice). Restart. This is the first wrong plan.
- **Water steps off too early or too late.** If she steps off before a rider reaches the foot,
  the ice thaws under him (300 ticks is plenty if they wait for her on the near bank). If a
  rider is in the shaft when she steps on, the gale stops and they fall back onto the ice and
  walk out. Recoverable.
- **Air holds the loft pad for Fire.** Still air but no ice: Fire lands in the water and dies.
  This is the second wrong plan. The stateable reason: only Water's feet make ice. Proved by
  shortcut 1.
- **Air stays in the hall.** Fire comes down with Water holding the pad. Then nobody can hold it
  for Water, and the gale throws her back up whenever she steps into the shaft. Proved by
  shortcut 2. Recover: Fire goes back up (Water holds the pad, Fire walks onto the ice, Water
  steps off), and then bring Air up as intended.
- **Fire stuck in the forge** because the hall pad was let go: anyone back on the hall pad opens
  it again.
- **Somebody rides the exit gale early.** The exit door is shut, so they bob under it. When Water
  stands on the hall pad the wind stops and they drop onto ice and walk out.
- Hint 3 names the "who is last upstairs" question. Hint 4 names the ice rule for Fire.

## Shortcuts that were closed

- **Jumping over either pool, or into either shaft from the side.** The shafts are sealed. The
  only way to a foot is a tunnel one tile high over the pool, so nobody can jump or stack.
  Shortcut 4 (Fire follows Water in) drowns.
- **Coming down with the wind on.** The gale lifts everyone, Water included. Shortcut 2 shows
  Water thrown back for 1500 ticks.
- **Coming down onto water with a non-Water holder.** Shortcut 1: Fire dies.
- **The forge without the hall pad.** Shortcut 3: Fire waits at the shut door.
- **Head stacks.** The loft floor is eleven tiles above the hall floor. The drop hole is a
  shaft seven tiles deep above a four-tile hall, out of reach even of a three-high stack (about
  5.6 tiles). Every liquid crossing is under a one-tile
  roof. The exit room is reached only from the top of the exit gale, behind the lever's door.
- **Air down the shaft instead of the mist.** That works, but only with Water on the pad for its
  ice. Then Water is last up and stranded, the same as shortcut 2.
- **Fire landing on Water's head in the unfrozen pool.** He doesn't drown, but he can't leave.
  The tunnel is one tile high, so if Water walks out he falls into the water. If they wait
  there, the next gale lifts both back up. A dead end, not a shortcut.

## Kinship with the campaign

Nearest is **Tidewater** (l40): one freeze pad, two pools that take turns. There the pad's
owner chooses between two crossings. Here the pad is shared with a wind switch anybody can
work, and the puzzle is about *who* is standing on it: still air comes from any body, ice only
from Water's. Nothing in Tidewater turns on who is the last upstairs.

`novelty.mjs` notes the core tag is close to Windage's. They share only the word "wind". Windage
is about a counterweight that can leave its scale only on a draught. Nothing here weighs
anything.

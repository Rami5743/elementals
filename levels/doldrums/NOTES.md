# Doldrums (`doldrums`) — Water + Air

**Introduces:** a wind that each of you can cross only while the other stands at its foot. Air
climbs the gale only over ice that Water makes below. Water comes down it only while Air, below,
stands on the plate that stills it. Air's home is upstairs, and the work upstairs is split so that
each climb unlocks the next. So Air has to leave the finished upper hall, go down her own mist
chute to still the wind for Water, and climb a second time.

Water + Air, motor challenge off. Solved in 32.1 s (1926 ticks), par 3900 ticks (65 s).

## The map

- **The gale** (2.7, column 34) is the only road between the lower hall and the upper hall. It
  lifts Water and Air alike. Its mouth is one tile of **water** under a roof one tile high: Water
  wades it, Air can cross only when it is ice, and nobody carries a rider through it. The column's
  own floor is rock.
- **The plate** (x 31, lower hall), wired inverted to the gale: anyone standing on it stills the
  wind, and then whoever is in the column falls.
- **The pad** (x 23, lower hall) freezes the mouth while Water stands on it, and for 4 s after. It
  stands in a **niche** behind a door that only the **lever** upstairs opens (latched).
- **Upstairs:** the lever (x 29), the **turbine** (x 31, Air only), which latches open the **wing**
  door, and a **grating** (x 27) over Air's chute. In the wing are **Water's second pad**, which
  freezes Air's **moat** (two tiles of water in a one-high crawl, frozen for as long as anyone plays
  once Water has stood on it), and beyond the moat **Air's exit**.
- **Air's chute:** drop through the grating, land in a pocket floored with **mist** (Air's own
  liquid), drop through the pocket's grating into the lower hall. Water lands in mist and dies;
  nobody climbs back up (the lower grating is five tiles over the floor).
- **Water's exit** is in the lower hall, behind the niche door.

## The intended solution

1. **Water rides the gale up alone** (nobody is on the plate, so it blows), and **pulls the lever**:
   the niche below opens. Air can't come: the mouth is water.
2. **Air stands on the plate.** The wind stops and **Water drops** to the foot and wades out.
3. Air steps aside, **Water goes into the niche and stands on the pad**: the mouth freezes.
4. **Air walks over the ice into the gale** and rides up. She **spins the turbine**: the wing opens.
5. **Water rides up** (Air is off the plate, so it blows) and **stands on the wing's pad**: Air's
   moat freezes. (Her gem is under the wing's roof.)
6. Now Water can't come down: nobody is below to still the wind. **Air drops through the grating**,
   down her mist chute (her gem is at the far end of the mist), and out into the lower hall.
7. **Air stands on the plate. Water drops** to the foot and wades out.
8. **Water stands on the pad** again: ice. **Air climbs a second time**, crosses the frozen moat
   and goes home. Water walks into the niche to hers.

## Why each player is needed

- **Water** is the only one who works a freeze pad, so she alone makes the ice Air needs to enter
  the wind, and she alone freezes Air's moat. She is the only one who can wade the mouth, so she is
  the only one who can climb before anything is open.
- **Air** is the only one who spins the turbine. She is the only one with a way down that isn't the
  gale: her mist chute. And whenever Water has to come down, Air is the only other body who can
  stand on the plate. `check` confirms that neither can finish while the other waits in their door.

## The insight

**Each crossing of the wind is held from its foot by the other player.** Air can't make her own ice
and Water can't still her own wind. So whoever crosses next needs the other one *below*. Air's home
is upstairs, and once the moat is frozen she is upstairs with nothing left to do there. The move
that finishes the level is for her to leave: down the chute, onto the plate, and up again on
Water's ice. Going down is what gets her home.

Requirement check (`references/difficulty.md`): sixteen dependent steps in four states of the map
(niche open / wing open / moat frozen / both home), each step needing the one before. Two mechanisms
work on each other: the still-air plate and the pad's ice are the two halves of one crossing, and
neither player can hold both. The interlock: each climb leaves the climber unable to come back
without the other below, so every trip up strands someone. Counter-intuitive steps: Water climbs
first, for an errand that is not hers, and Air goes down from the hall where her home is. One
resource has several claims: the foot of the wind, wanted below by whoever must cross next. The
order is forced and is not written on the map. The rules are all visible: the plate, the pad, the
one tile of water and the mist.

**Novelty.** `novelty.mjs`: PASS (invented) with `home-above-goes-down-to-hold-the-foot`. The
foot-of-the-wind rule (`whoever-stills-the-wind-decides-who-may-land`) comes from a level for
another player count, where the plate and the pad are one tile and a third player makes the
difference. Here they are two tiles, so nobody can be still air and ice at once, and Air can
never come down the wind while Water is up. With two players, the twist is that the two homes are
on different floors. The core tag only shares common words ("each", "other", "only") with Shoulder
Keys and Linked Rings, whose cores (keys over the other's liquid, a Chinese-rings lever lock) are
unrelated.

**Length.** 32.1 s, over the 30 s mark. The extra phase is the opening (steps 1–3). The pad is
locked until Water has climbed alone, so the level teaches the descent rule (Water can only come
down onto Air's still air) on the way, before the same rule traps the players in step 6. Without
it the level ran 20.9 s.

## Likely failures and how players recover

`recovery.mjs` plays three of these and wins every time with nobody dead (37–42 s):

- **Air goes home as soon as the moat is ice.** Water is held under the roof of the wind with
  nobody below. Air walks back out over the frozen moat, takes her chute and stills the wind.
- **Air tries to come down the gale while Water stands on the plate, with no ice.** She falls to
  the rock at the foot of the column, shut in by the water in the mouth. When Water steps off the
  plate, the wind carries Air back up. Nothing is lost.
- **Air stands on the plate too early,** before Water has pulled the lever. Water falls back with
  nothing done. Air steps off and Water rides up again.

Other wrong plans, recovered the same way. **Air waits for Water to come up first in step 4**: Water
can ride up, but the wing is still shut, and Air can't follow without ice. Air stands on the plate,
Water comes down and holds the pad. **Air tries the gale without the pad**: she stops at the water
in the mouth (walking in is death in plain sight). **Water waits upstairs for the wind to stop**:
it never will while nobody is below.

Nothing can be used up or lost. The plate, the pads and the gale work every time. Every door that
opens latches open. The moat stays frozen once frozen. Air's chute is always there and always
leads to the plate. Air can also come down the gale if Water steps from the pad to the plate inside
the pad's 4 s, which is an alternative to the chute, not a requirement. The only lethal tiles are
water and mist, each in plain sight and each lethal only to the player who would have to walk into
it on purpose.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports each failing for the reason
given:

- **Air rides up on Water's head**, skipping the ice: `air timed out waiting for up the gale on
  Water's head (at 32.69)`. The mouth's roof is one tile above the floor, so it scrapes Air off at
  the edge and Water goes up alone.
- **Air walks over the mouth while it is water**: `air died`.
- **Water rides down Air's mist chute on her head**, skipping the plate: `water timed out waiting
  for down the chute on Air's head (at 27.84)`. When Air drops through the grating, the grating
  keeps whoever stands on her.
- **Water drops down the mist chute alone and steers for the grating at its foot**: `water died`
  in the mist. The chute is two tiles from the lower grating, too far to steer in a two-tile fall.
- **Gates held open:** `check` lists none. The niche and the wing doors latch, and nothing that
  matters waits behind a door anyone could hold.
- **Head-stacks and boosts:** the two halls are eleven tiles apart, and the lower hall and the mist
  pocket are four tiles high, so no tower or boost reaches anything. The column is one tile wide.

## Kinship with the campaign

The nearest campaign levels are **Crosswind** (Water + Air: mist for Air, water for Water, and Air
carries a passenger) and **Flue** (a gale strong enough to carry Fire and a passenger). There the
wind carries both players together or carries one past an obstacle. Here nobody ever rides anyone.
The wind is a one-way street whose direction for each player is held by the other from its foot.
The puzzle is the schedule of who is above and who is below, not getting across. Nearest in this
repo by ingredients: **Updraft Duet** (a landing that melts once you leave the pad) and
**Springboard** (the liquid at the foot of the shaft picks who is thrown). Both are about one
crossing, not about who must be standing below each time.

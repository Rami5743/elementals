# Dead Letter

**Introduces:** gates that stand on gratings, so nobody can hold one open with their head: a gate
that shuts on you posts you down its manhole. Each gate is opened for Earth from below, from a
button in one element's own liquid, and whoever presses it races the gate back up a ladder of
gratings before it shuts.

Fire + Water + Earth, motor on. Solution 33.0 s, par 70 s.

## The map

Three rooms in a row along the top, divided by three two-tile gates (gate 1, 2, 3). Each gate stands
on a two-tile grating, the mouth of a shaft that drops five rungs of gratings (one every other row)
to a crawlway one tile high. Crawl 1 runs under gates 1 and 2 and ends at the left in a pool of
**water** (Water's button, gate 1) and at the right in **mud** (Earth's button, gate 2). Through the
mud only, it joins crawl 2 under gate 3, which ends in **lava** (Fire's button, gate 3). Earth's
heavy plates open the gates from above: one each side of gate 1, one in the third room for gate 2,
one each side of gate 3. One-way chutes drop from the third room into crawl 1 and from the last room into crawl 2.

## The intended solution

1. **Gate 1, from above.** Earth stands on the heavy plate in the first room. Water drops down
   gate 1's manhole (Down on the grating, then down the rungs) and walks to her water at the far
   left of the crawl (taking her gem just past the shaft). Fire walks through into the second room.
2. **Gate 1, from below.** Earth steps off and stands by the gate. Water presses her button: the gate
   opens for 505 ticks. Earth does **not** go through it: he drops down the manhole and crawls off
   to the right. Water runs back to the shaft, climbs the five rungs and jumps up into the doorway
   before it shuts, and steps out into the second room.
3. **Gate 2.** Earth crawls to the mud at the right end of crawl 1 and presses his button (365
   ticks). Fire and Water, waiting at gate 2, walk through. Earth races back to gate 2's shaft,
   climbs it and comes up into the third room, onto the plate for gate 3 (and jumps for his gem,
   which hangs over that plate).
4. **Gate 3.** With Earth on the plate, Fire drops down gate 3's manhole into crawl 2 (his gem is in
   its left end) and goes to the lava; Water walks through to the exits. Earth steps off and waits
   by the gate. Fire presses his button (425 ticks); Earth walks through; Fire races up gate 3's
   shaft and everyone goes home.

## Why each player is needed

- **Earth** is the only weight that opens a gate from above (every plate is heavy), and the only one
  who can stand in the mud where gate 2's button is. So he holds gate 1 and gate 3 for the others,
  and is the only one who can ever open gate 2.
- **Water** is the only one who can stand in the water at the end of crawl 1, so she is the only one
  who can open gate 1 for Earth. Without her, Earth never gets off the first room.
- **Fire** is the only one who can stand in the lava at the end of crawl 2, so he is the only one
  who can open gate 3 for Earth.
- Earth can never open a gate for himself from above (he would be standing on the plate, five tiles
  away), and nothing can hold a gate up for him, so every gate he passes needs somebody else below.

## The insight

A gate on a grating can't be held: it posts whoever stands under it. So the only way to bring the
last one through is from underneath, and it is a race. Then the real aha: gate 2's button is in the
mud, so Earth must be **in** the crawl when he gets there. When Water opens gate 1 for him, the
open doorway is not the way: the manhole under it is. The gate gets used backwards, as a hatch
going down.

## The motor beat

Three races, each from a button in a liquid back up a five-rung ladder of gratings, with about
1.5 to 2 s of slack on each (measured: every timer cut by 90 ticks still solves; Water's, the
tightest, fails when cut by 120). A missed rung only drops you a rung. Missing the window costs a
lap, never the level: the gate either shuts above you (you are still in the crawl, so press again)
or shuts on you in the doorway and posts you straight back down to try again. Nobody dies in any
of it, and there are no gaps to jump.

## Likely failures and how players recover

- **Holding a gate with a head.** The first thing players try: Earth on the plate, a partner in the
  doorway, Earth runs. The gate posts the partner down the manhole and shuts in Earth's face, which
  is also how the level shows that the shafts are there. The partner climbs out the next time the
  gate opens.
- **Earth walks through gate 1 in Water's window** (the natural plan: the gate's open, go). He then
  stands at gate 2 with nobody able to open it. Recovery: Earth holds gate 1 from the second room's
  plate, Water (if she has come up) drops back down, presses again, and this time Earth drops in.
  Measured with a throwaway script playing exactly that (walk through, recover, finish): 44.1 s
  against the 33.0 s solution, so the wrong plan costs about eleven seconds and never the level.
- **Water climbs out the wrong side, or Earth comes up into the wrong room.** Two one-way chutes,
  from the third room into crawl 1 and from the last room into crawl 2, mean nobody past gate 2 is
  ever cut off from the crawls, and Earth, from either crawl (the two are joined through his mud),
  can always reach his own button and come up at gate 2. From there his plates reopen gate 1 or
  gate 3, and anyone in crawl 1 can reach Water's button. The first room deliberately has no chute
  and the second room none either: one there would let Earth walk through gate 1 and still get
  down, and the level is about going down the manhole instead.
- **Earth is posted into crawl 2** (standing in gate 3's doorway as it shuts). He walks back through
  his own mud into crawl 1 and climbs out at gate 2 with his own button.
- **Somebody misses a race.** They press again (see above).

No state of the map is unwinnable. There are no objects to lose and nothing in the crawls that can
be used up. I went through every room each player can end up in, and in each case there is a way
back to a key for whoever needs it (above). The only walk-in deaths are stepping into somebody
else's liquid at the end of a crawl, which restarts the level like any death.

## Shortcuts that were closed

- **Holding a gate open with a head** (`check` listed no ? notes: every gate stands on a grating, so
  none can rest on anyone). Scripted twice, as shortcuts: *Fire holds gate 1 open with his head for
  Earth* (fails: Fire is posted, and Earth "could not reach x=12") and *Water holds gate 3 open with
  her head for Earth* (fails: Earth "could not reach x=35").
- **Earth walks through gate 1 instead of going down** — scripted: fails because nobody can open
  gate 2 for him ("timed out waiting for somebody to open gate 2 for Earth"). Gate 2's only inputs
  are Earth's mud button and Earth's own plate beyond it.
- **Pressing somebody else's button.** Each button stands over the middle of a three-tile pool at the
  end of a crawl one tile high: nobody can jump there, and from the nearest rock no other body
  reaches the button's tile.
- **Running from a plate through the gate.** Every heavy plate is five or more tiles from its gate,
  and a three-tile gate falls to head height in 16 ticks: Earth is nowhere near.
- **Over the gates.** Rock runs from each gate's top to the roof, and the hall is six rows high, so
  no stack gets over.
- **Plates pressed from below.** Every plate stands on rock.
- **Riders.** The crawls are one tile high, so nobody can carry anybody along them or through a
  liquid.

## Kinship with the campaign

The nearest campaign level is **Relay** (`l60_relay`): each player holds a bridge for someone, then
runs when they press. There, the holder is the key and the run is across the top. Here, nobody can
hold anything open with their body at all: the run is up from underneath, through the very doorway
the partner walked through, and the turn is that the open gate is used as a hatch to go down rather
than a door to go through. The posting itself is `door-pushes-you-through` (used at other player
counts as the only way down a shaft); here it closes the head-hold and doubles as the retry for a
missed race.

The novelty check said PASS (invented) for `manhole-under-the-gate`. It noted the core tag shares the
words "gate" and "shuts" with Lock Flight's (`one-more-held-plate-shuts-the-gate`); Lock Flight is
about counting held plates, nothing here counts.

## Gems

- **Water**: in crawl 1 just past the shaft from gate 1, the other way from her button: a detour she
  can only make while she is down there.
- **Fire**: in the left end of crawl 2, the other way from his lava: a detour he can make on the way
  down, or squeeze into his race.
- **Earth**: hanging over the plate that holds gate 3: jumping for it lets go of the gate for a
  moment, so he takes it before Fire goes down the manhole or after.
